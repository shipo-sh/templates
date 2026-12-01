import os, socket
from flask import Flask

app = Flask(__name__)

@app.get("/")
def index():
    who = os.environ.get("GREETING", "Ahla")
    return f"{who} depuis Flask sur Shipo 🐍 (pod {socket.gethostname()})\n"
