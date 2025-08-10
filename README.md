# ♟️ Quite Move - Professional Chess Website

A beautiful, fully-featured chess website with integrated Stockfish AI engine, stunning visual effects, and professional Chess.com-inspired design.

![Chess Website](https://img.shields.io/badge/Chess-Website-gold?style=for-the-badge&logo=chess&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.8+-blue?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-2.3.3-green?style=for-the-badge&logo=flask&logoColor=white)
![Stockfish](https://img.shields.io/badge/Stockfish-AI-red?style=for-the-badge&logo=chess&logoColor=white)

## ✨ Features

### 🎮 **Game Features**
- **Full Chess Game**: Complete implementation with all chess rules
- **Stockfish AI Integration**: Play against powerful AI with adjustable difficulty
- **Player vs Computer**: Choose your color (White/Black)
- **Move Validation**: Legal move checking and game state management
- **Game Results**: Checkmate, stalemate, and draw detection

### 🎨 Professional Interface
- **Chess.com-Inspired Design**: Dark theme with professional styling
- **FontAwesome Chess Icons**: Beautiful, crisp chess piece icons
- **Board Flip Feature**: Switch perspective between white and black
- **Responsive Design**: Optimized for desktop and mobile devices
- **Smooth Animations**: Polished transitions and visual feedback

### 🎵 Advanced Audio System
- **Sophisticated Sound Engine**: ADSR envelope-based audio synthesis
- **Contextual Sound Effects**: Different sounds for moves, captures, checks, castling, and game endings
- **Professional Audio Quality**: Layered frequencies for rich, chess-appropriate sounds

### 🎯 Advanced Features
- **Game Result Popups**: Professional modals showing win/loss/draw with detailed information
- **Draw & Resignation Options**: Full game control with confirmation dialogs
- **Move Navigation**: Step through game history with previous/next move buttons
- **Notes System**: Take and save notes during gameplay with localStorage persistence
- **Move History**: Complete game record in algebraic notation
- **Real-time Game State**: Live updates of check, checkmate, stalemate, and draws
- **Game Timing**: Track and display game duration

### 🎮 Game Controls & UI
- **Game Management**: New game, draw offers, and resignation options
- **Player Color Selection**: Choose white or black when playing against AI
- **Move Validation**: Real-time legal move checking with visual feedback
- **Game Status Display**: Clear indication of current player, check, and game state
- **Professional Popups**: Elegant result screens with game statistics

## 📋 Requirements

- Python 3.8+
- Stockfish chess engine
- Modern web browser with JavaScript support

## 🚀 Installation

1. **Clone or download this project**

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Install Stockfish**:

   ### Windows:
   - Download Stockfish from [official website](https://stockfishchess.org/download/)
   - Extract to `engines/` folder or add to PATH
   - Or use chocolatey: `choco install stockfish`

   ### macOS:
   ```bash
   brew install stockfish
   ```

   ### Linux (Ubuntu/Debian):
   ```bash
   sudo apt-get install stockfish
   ```

4. **Run the application**:
   ```bash
   python app.py
   ```

5. **Open your browser** and navigate to `http://localhost:5000`

## 🎮 How to Play

### Game Modes
- **Player vs Player**: Two human players take turns on the same device
- **Player vs Computer**: Choose your color (white/black) and play against Stockfish AI
- **Computer vs Computer**: Watch AI vs AI matches with adjustable difficulty

### Making Moves
1. Click on a piece to select it (legal moves highlight in green)
2. Click on destination square to move
3. Captures are highlighted in red
4. Special moves (castling, en passant) are automatically handled

### Advanced Controls
- **🔄 New Game**: Reset board to starting position
- **🤖 AI Move**: Force computer to move immediately
- **⚙️ Difficulty**: Adjust AI strength (1-10 levels)
- **🔄 Flip Board**: Change board perspective
- **🤝 Offer Draw**: Propose a draw to opponent
- **🏳️ Resign**: Surrender the current game
- **📝 Notes**: Take game notes (saved locally)
- **⬅️➡️ Navigate**: Review previous moves in game history

## ⚙️ Configuration & Technical Details

### Stockfish Engine
The application automatically searches for Stockfish in common locations:
- System PATH
- `/usr/local/bin/stockfish` (macOS/Linux)  
- `/usr/bin/stockfish` (Linux)
- `./stockfish.exe` (Local directory)
- `./engines/stockfish.exe` (Engines subdirectory)

If Stockfish is not found, the AI will make random legal moves as fallback.

### Audio System
- Advanced Web Audio API implementation
- ADSR envelope synthesis for professional sound quality
- Contextual audio: different sounds for moves, captures, checks, castling, promotions, and game endings
- Fully configurable and can be muted

## 🔌 API Endpoints

- `GET /api/game_state` - Retrieve current game state and board position
- `POST /api/make_move` - Submit a player move (with validation)
- `POST /api/ai_move` - Request AI to calculate and make next move
- `POST /api/reset` - Reset game to initial state

## 🛠️ Development & Architecture

### Project Structure
```
quite-move/
├── app.py                 # Flask backend with Stockfish integration
├── requirements.txt       # Python dependencies
├── stockfish.exe         # Stockfish engine (Windows)
├── engines/              # Alternative engine location
├── templates/
│   └── index.html        # Main interface with Chess.com styling
├── static/
│   ├── style.css         # Professional dark theme styling
│   ├── chess.js          # Main game logic and UI interactions
│   └── sounds.js         # Advanced audio system
└── README.md             # This file
```

### Key Technologies
- **Backend**: Python Flask with python-chess library
- **Frontend**: Vanilla JavaScript with advanced DOM manipulation
- **Chess Engine**: Stockfish integration with configurable difficulty
- **UI Framework**: Custom CSS with FontAwesome icons
- **Audio**: Web Audio API with sophisticated sound synthesis

## 🐛 Troubleshooting

### Stockfish Not Found
If you see "Stockfish not found" in the console:
1. Verify Stockfish installation: type `stockfish` in terminal/command prompt
2. Add Stockfish to your system PATH environment variable
3. Place `stockfish.exe` directly in the project root directory
4. Ensure proper file permissions for execution

### Port Already in Use
If port 5000 is occupied, modify the last line in `app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=8000)  # Use different port
```

### Audio Issues
- Ensure browser allows autoplay for the website
- Check browser console for Web Audio API errors
- Some browsers require user interaction before enabling audio

### Performance Issues  
- Lower Stockfish difficulty level (1-3) for faster moves
- Close other browser tabs to free up memory
- Ensure adequate system resources for AI calculations

## 🤝 Contributing

Contributions are welcome! Areas for potential improvement:
- Additional chess variants (King of the Hill, Chess960, etc.)
- Online multiplayer with WebSocket support  
- Advanced analysis features (position evaluation, opening book)
- Mobile app development
- Tournament mode with multiple games

Please feel free to submit pull requests or open issues for bugs and feature requests.

## 📄 License

This project is open source and available under the MIT License. Feel free to modify, distribute, and use for personal or commercial projects.

## 🎯 Features Showcase

This chess website demonstrates advanced web development techniques:
- **Full-stack Architecture**: Flask backend with JavaScript frontend
- **Real-time Interactivity**: Responsive UI with immediate feedback
- **AI Integration**: Sophisticated chess engine integration  
- **Professional Design**: Chess.com-inspired user interface
- **Advanced Audio**: Custom sound synthesis for immersive experience
- **Data Persistence**: Local storage for user preferences and notes
- **Comprehensive Game Logic**: Complete chess rule implementation with edge cases

Perfect for chess enthusiasts, web developers learning full-stack development, or anyone interested in game development with AI integration!
