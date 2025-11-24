from .llm_service import LLMService
from ..models import ChatSession, Message
from django.shortcuts import get_object_or_404

class ChatManager:
    def __init__(self, session: ChatSession, llm: LLMService = None, max_user_turns:int = 5):
        self.session = session
        self.llm = llm or LLMService()
        self.max_user_turns = max_user_turns

    @classmethod
    def new_session(cls):
        s = ChatSession.objects.create()
        return s

    @classmethod
    def get_session(cls, session_id):
        return get_object_or_404(ChatSession, id=session_id)

    def add_user_message(self, text: str):
        return Message.objects.create(session=self.session, role="user", content=text)

    def add_assistant_message(self, text: str):
        return Message.objects.create(session=self.session, role="assistant", content=text)

    def get_history_for_llm(self):
        msgs = []
        for m in self.session.messages.all():
            msgs.append({"role": m.role, "content": m.content})
        return msgs

    def should_finish(self) -> bool:
        user_msgs_count = self.session.messages.filter(role="user").count()
        return user_msgs_count >= self.max_user_turns

    def finish(self):
        self.session.finished = True
        self.session.save()

    def ask_and_record(self, user_text: str) -> str:
        # add user message
        self.add_user_message(user_text)
        history = self.get_history_for_llm()
        ai_text = self.llm.reply(history)
        self.add_assistant_message(ai_text)
        if self.should_finish():
            self.finish()
        return ai_text
