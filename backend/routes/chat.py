from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from bson import ObjectId
from datetime import datetime
from groq import AsyncGroq
import os
from database import get_database
from models import ChatRequest

router = APIRouter(prefix="/api/chat", tags=["chat"])

@router.post("/")
async def chat(request: ChatRequest):
    db = await get_database()

    # Get or create conversation
    if request.conversation_id:
        conv = await db.conversations.find_one(
            {"_id": ObjectId(request.conversation_id)}
        )
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conv = {
            "title": request.message[:40],
            "messages": [],
            "created_at": datetime.utcnow()
        }
        result = await db.conversations.insert_one(conv)
        conv["_id"] = result.inserted_id

    # Build message history for Groq
    user_msg = {
        "role": "user",
        "content": request.message,
        "timestamp": datetime.utcnow()
    }
    conv["messages"].append(user_msg)
    history = [
        {"role": m["role"], "content": m["content"]}
        for m in conv["messages"]
    ]

    async def generate():
        full_response = ""
        client = AsyncGroq(api_key=os.getenv("GROQ_API_KEY"))

        # Send conversation_id to frontend first
        yield f"data: {{\"conversation_id\": \"{str(conv['_id'])}\"}}\n\n"

        # Stream response from Groq
        stream = await client.chat.completions.create(
            model=os.getenv("GROQ_MODEL"),
            messages=history,
            stream=True,
            max_tokens=1024,
        )

        async for chunk in stream:
            token = chunk.choices[0].delta.content or ""
            full_response += token
            safe_token = token.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")
            yield f"data: {{\"token\": \"{safe_token}\"}}\n\n"

        # Save both messages to MongoDB after streaming is done
        assistant_msg = {
            "role": "assistant",
            "content": full_response,
            "timestamp": datetime.utcnow()
        }
        await db.conversations.update_one(
            {"_id": conv["_id"]},
            {"$push": {"messages": {"$each": [user_msg, assistant_msg]}}}
        )
        yield "data: [DONE]\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")


@router.get("/conversations")
async def list_conversations():
    db = await get_database()
    convs = await db.conversations.find(
        {}, {"messages": 0}
    ).sort("created_at", -1).to_list(50)
    for c in convs:
        c["id"] = str(c.pop("_id"))
    return convs


@router.get("/conversations/{conv_id}")
async def get_conversation(conv_id: str):
    db = await get_database()
    conv = await db.conversations.find_one({"_id": ObjectId(conv_id)})
    if not conv:
        raise HTTPException(status_code=404, detail="Not found")
    conv["id"] = str(conv.pop("_id"))
    return conv


@router.delete("/conversations/{conv_id}")
async def delete_conversation(conv_id: str):
    db = await get_database()
    await db.conversations.delete_one({"_id": ObjectId(conv_id)})
    return {"message": "Deleted"}