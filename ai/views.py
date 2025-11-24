from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import render
from .models import ChatSession, Message
from .serializers import ChatSessionSerializer, MessageSerializer
from .services.chat_manager import ChatManager
from .services.score_service import ScoreService

class CreateSessionAPIView(APIView):
    def post(self, request):
        session = ChatManager.new_session()
        serializer = ChatSessionSerializer(session)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class ChatAPIView(APIView):
    """
    POST /api/ai/chat/  body: {"session_id": "<uuid>", "message": "Hello"}
    If session_id omitted, new session created.
    """
    def post(self, request):
        data = request.data
        message = data.get("message")
        if not message:
            return Response({"detail":"Missing 'message'."}, status=status.HTTP_400_BAD_REQUEST)

        session_id = data.get("session_id")
        if session_id:
            session = ChatManager.get_session(session_id)
        else:
            session = ChatManager.new_session()

        manager = ChatManager(session)
        ai_reply = manager.ask_and_record(message)

        return Response({
            "session_id": str(session.id),
            "reply": ai_reply,
            "finished": session.finished
        })

class ScoreAPIView(APIView):
    def get(self, request, session_id):
        session = ChatManager.get_session(session_id)
        msgs = session.messages.all()
        scorer = ScoreService(msgs)
        result = scorer.analyze()
        return Response({
            "session_id": str(session.id),
            "score": result["score"],
            "per_category": result["per_category"],
            "raw_hits": result["raw_hits"]
        })

def ChatView(request):
    """Frontend view for the chat interface"""
    return render(request, 'ai/views/chat.html')
