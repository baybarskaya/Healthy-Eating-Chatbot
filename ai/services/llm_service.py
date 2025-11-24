import os
from openai import OpenAI
from typing import List, Dict

OPENAI_KEY = os.getenv("OPENAI_API_KEY")

class LLMService:
    def __init__(self, api_key: str = None, model: str = "gpt-4o-mini"):
        self.api_key = api_key or OPENAI_KEY
        self.client = OpenAI(api_key=self.api_key)
        self.model = model
        self.system_prompt = (
            "You are a friendly, concise Healthy Eating Coach. "
            "Engage the user in a role-playing conversational way about healthy eating. "
            "Ask open questions and respond helpfully."
        )

    def build_messages(self, history: List[Dict]) -> List[Dict]:
        
        messages = [{"role": "system", "content": self.system_prompt}]
        messages.extend(history)
        return messages

    def reply(self, history: List[Dict], max_tokens: int = 200) -> str:
        messages = self.build_messages(history)
        completion = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            max_tokens=max_tokens,
        )
        text = completion.choices[0].message.content or ""
        return text.strip()
