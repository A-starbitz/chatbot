from flask import Flask, request, jsonify
from datetime import datetime
import math

app = Flask(__name__)

# Memory for custom knowledge + name
knowledge = {}
user_name = None

@app.route("/chat", methods=["POST"])
def chat():
    global user_name, knowledge
    data = request.json
    text = data.get("message", "").strip()
    lower = text.lower()

    # Learn new Q&A
    if lower.startswith("learn:"):
        try:
            q, a = text[6:].split("|")
            knowledge[q.strip().lower()] = a.strip()
            return jsonify(reply=f"Got it! I’ll remember '{q.strip()}' means '{a.strip()}'")
        except:
            return jsonify(reply="Format is: learn: question | answer")

    # Name
    if lower.startswith("my name is"):
        user_name = text.split("is")[-1].strip()
        return jsonify(reply=f"Nice to meet you, {user_name}!")
    if "what's my name" in lower or "what is my name" in lower:
        return jsonify(reply=f"Your name is {user_name}" if user_name else "I don’t know your name yet.")

    # Math
    try:
        if any(op in text for op in "+-*/^()"):
            expr = text.replace("^", "**")
            result = eval(expr, {"__builtins__": None, "math": math.__dict__})
            return jsonify(reply=f"The answer is {result}")
    except:
        pass

    # Unit conversions
    if "cm to inch" in lower:
        num = float(lower.split()[0])
        return jsonify(reply=f"{num} cm = {num/2.54:.2f} inches")
    if "kg to lb" in lower:
        num = float(lower.split()[0])
        return jsonify(reply=f"{num} kg = {num*2.205:.2f} lb")
    if "km to mi" in lower:
        num = float(lower.split()[0])
        return jsonify(reply=f"{num} km = {num*0.621:.2f} miles")
    if "f to c" in lower:
        num = float(lower.split()[0])
        return jsonify(reply=f"{num}°F = {(num-32)*5/9:.2f} °C")

    # Date / Time
    if "time" in lower:
        return jsonify(reply="The time is " + datetime.now().strftime("%H:%M:%S"))
    if "date" in lower:
        return jsonify(reply="Today is " + datetime.now().strftime("%Y-%m-%d"))

    # Jokes
    if "joke" in lower:
        jokes = [
            "Why don’t skeletons fight each other? They don’t have the guts! 😂",
            "I told my computer I needed a break, and it froze. ❄️",
            "Why did the scarecrow win an award? Because he was outstanding in his field! 🌾"
        ]
        import random
        return jsonify(reply=random.choice(jokes))

    # Learned responses
    if lower in knowledge:
        return jsonify(reply=knowledge[lower])

    # Defaults
    responses = {
        "hello": "Hi there! How can I help?",
        "hi": "Hello 👋",
        "how are you": "I’m doing great, thanks!",
        "who are you": "I’m ETYNTK Chatty, your Python-powered bot.",
        "bye": "Goodbye! See you soon."
    }
    for key, value in responses.items():
        if key in lower:
            return jsonify(reply=value)

    return jsonify(reply="Hmm 🤔 I don’t know that yet. Teach me with: learn: question | answer")


if __name__ == "__main__":
    app.run(debug=True)
from flask import Flask, request, jsonify