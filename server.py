from flask import Flask, request, jsonify
import sqlite3
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  

DB_FILE = "tokushi01.db"

def connect_db():
    return sqlite3.connect(DB_FILE)

# ユーザー登録
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    username = data["username"]
    password = data["password"]

    conn = connect_db()
    cur = conn.cursor()

    try:
        cur.execute("INSERT INTO users (username, password) VALUES (?, ?)", (username, password))
        conn.commit()
        return jsonify({"message": "User registered successfully"})
    except sqlite3.IntegrityError:
        return jsonify({"message": "そのユーザー名は既に存在しています"})
    finally:
        conn.close()

# ログイン認証
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data["username"]
    password = data["password"]

    conn = connect_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE username=? AND password=?", (username, password))
    user = cur.fetchone()
    conn.close()

    if user:
        return jsonify({"message": "Login successful"})
    else:
        return jsonify({"message": "ユーザー名またはパスワードが違います"})

# スコア保存API
@app.route("/add_score", methods=["POST"])
def add_score():
    data = request.get_json()
    username = data["username"]
    game_name = data["game_name"]
    score = data["score"]
    difficulty = data.get("difficulty")

    conn = connect_db()
    cur = conn.cursor()

    # ユーザーIDを取得
    cur.execute("SELECT id FROM users WHERE username=?", (username,))
    user = cur.fetchone()
    if not user:
        conn.close()
        return jsonify({"message": "ユーザーが存在しません"}), 400

    user_id = user[0]

    # スコアを追加
    cur.execute(
        "INSERT INTO scores (user_id, game_name, score,difficulty) VALUES (?, ?, ?,?)",
        (user_id, game_name, score,difficulty)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "スコア保存成功"})

# スコア取得API
@app.route("/get_scores", methods=["GET"])
def get_scores():
    username = request.args.get("username")

    conn = connect_db()
    cur = conn.cursor()

    cur.execute("SELECT id FROM users WHERE username=?", (username,))
    user = cur.fetchone()
    if not user:
        conn.close()
        return jsonify({"message": "ユーザーが存在しません"}), 400

    user_id = user[0]

    # 最新スコアを取得（降順で5件）
    cur.execute("""
        SELECT game_name, score, difficulty, created_at
        FROM scores
        WHERE user_id=?
        ORDER BY created_at DESC
        """, (user_id,))
    rows = cur.fetchall()
    conn.close()

    scores = [
        {"game": row[0], "score": row[1], "difficulty": row[2], "playDate": row[3]}
        for row in rows
    ]

    return jsonify(scores)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
