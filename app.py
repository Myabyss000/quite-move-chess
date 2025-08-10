from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import chess
import chess.engine
import os
import threading
import time

app = Flask(__name__)
CORS(app)

class ChessGame:
    def __init__(self):
        self.board = chess.Board()
        self.engine = None
        self.engine_path = self.find_stockfish()
        self.init_engine()
        
    def find_stockfish(self):
        """Find Stockfish executable"""
        possible_paths = [
            "stockfish",  # If in PATH
            "stockfish.exe",  # Windows
            "/usr/local/bin/stockfish",  # macOS/Linux
            "/usr/bin/stockfish",  # Linux
            "./stockfish.exe",  # Local directory
            "./engines/stockfish.exe",  # Engines subdirectory
        ]
        
        for path in possible_paths:
            try:
                # Test if the path works
                engine = chess.engine.SimpleEngine.popen_uci(path)
                engine.quit()
                return path
            except:
                continue
        
        return None
    
    def init_engine(self):
        """Initialize Stockfish engine"""
        if self.engine_path:
            try:
                self.engine = chess.engine.SimpleEngine.popen_uci(self.engine_path)
                self.engine.configure({"Threads": 1, "Hash": 16})
            except Exception as e:
                print(f"Failed to initialize Stockfish: {e}")
                self.engine = None
        else:
            print("Stockfish not found. AI moves will be random.")
    
    def make_move(self, move_str):
        """Make a move on the board"""
        try:
            move = chess.Move.from_uci(move_str)
            if move in self.board.legal_moves:
                self.board.push(move)
                return True
            return False
        except:
            return False
    
    def get_ai_move(self, time_limit=1.0):
        """Get AI move from Stockfish"""
        if self.engine and not self.board.is_game_over():
            try:
                result = self.engine.play(self.board, chess.engine.Limit(time=time_limit))
                return result.move.uci() if result.move else None
            except:
                pass
        
        # Fallback to random legal move
        legal_moves = list(self.board.legal_moves)
        if legal_moves:
            import random
            return random.choice(legal_moves).uci()
        return None
    
    def get_game_state(self):
        """Get current game state"""
        return {
            'fen': self.board.fen(),
            'turn': 'white' if self.board.turn else 'black',
            'is_check': self.board.is_check(),
            'is_checkmate': self.board.is_checkmate(),
            'is_stalemate': self.board.is_stalemate(),
            'is_game_over': self.board.is_game_over(),
            'legal_moves': [move.uci() for move in self.board.legal_moves]
        }
    
    def reset_game(self):
        """Reset the game"""
        self.board.reset()
    
    def __del__(self):
        """Cleanup engine on destruction"""
        if self.engine:
            self.engine.quit()

# Global game instance
game = ChessGame()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/game_state')
def get_game_state():
    return jsonify(game.get_game_state())

@app.route('/api/make_move', methods=['POST'])
def make_move():
    data = request.json
    move = data.get('move')
    
    if game.make_move(move):
        game_state = game.get_game_state()
        return jsonify({
            'success': True,
            'game_state': game_state
        })
    else:
        return jsonify({
            'success': False,
            'error': 'Invalid move'
        })

@app.route('/api/ai_move', methods=['POST'])
def get_ai_move():
    if game.board.is_game_over():
        return jsonify({
            'success': False,
            'error': 'Game is over'
        })
    
    ai_move = game.get_ai_move()
    if ai_move and game.make_move(ai_move):
        game_state = game.get_game_state()
        return jsonify({
            'success': True,
            'move': ai_move,
            'game_state': game_state
        })
    else:
        return jsonify({
            'success': False,
            'error': 'Could not generate AI move'
        })

@app.route('/api/reset', methods=['POST'])
def reset_game():
    game.reset_game()
    return jsonify({
        'success': True,
        'game_state': game.get_game_state()
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)
