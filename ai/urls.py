from django.urls import path
from .views import CreateSessionAPIView, ChatAPIView, ScoreAPIView

urlpatterns = [
    path("session/create/", CreateSessionAPIView.as_view(), name="create-session"),
    path("chat/", ChatAPIView.as_view(), name="chat"),
    path("score/<uuid:session_id>/", ScoreAPIView.as_view(), name="score"),
]
