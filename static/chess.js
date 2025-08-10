class ChessGame {
    constructor() {
        this.board = null;
        this.selectedSquare = null;
        this.gameState = null;
        this.gameMode = 'pvp'; // pvp, pvc, cvc
        this.playerColor = 'white'; // white, black (for pvc mode)
        this.isPlayerTurn = true;
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.moveCount = 0;
        this.boardFlipped = false;
        this.sounds = new ChessSounds();
        
        // New properties for enhanced features
        this.gameHistory = []; // Full game history for navigation
        this.currentMoveIndex = -1; // Current position in history
        this.gameNotes = '';
        this.gameEnded = false;
        this.gameResult = null;
        this.gameStartTime = null;
        this.gameDuration = 0;
        
        // FontAwesome chess piece icons
        this.pieceSymbols = {
            'K': 'fas fa-chess-king', 
            'Q': 'fas fa-chess-queen', 
            'R': 'fas fa-chess-rook', 
            'B': 'fas fa-chess-bishop', 
            'N': 'fas fa-chess-knight', 
            'P': 'fas fa-chess-pawn',
            'k': 'fas fa-chess-king', 
            'q': 'fas fa-chess-queen', 
            'r': 'fas fa-chess-rook', 
            'b': 'fas fa-chess-bishop', 
            'n': 'fas fa-chess-knight', 
            'p': 'fas fa-chess-pawn'
        };
        
        this.init();
        this.showWelcomeMessage();
    }
    
    showWelcomeMessage() {
        const status = document.getElementById('status');
        status.textContent = 'Select your game mode and start playing!';
        setTimeout(() => {
            if (status.textContent.includes('Select your game mode')) {
                status.textContent = 'Ready to play';
            }
        }, 3000);
    }
    
    async init() {
        this.createBoard();
        this.setupEventListeners();
        await this.loadGameState();
        this.loadNotes();
        
        // Initialize game history with starting position
        if (this.gameState) {
            this.gameHistory = [JSON.parse(JSON.stringify(this.gameState))];
            this.currentMoveIndex = 0;
            this.updateNavigationButtons();
        }
    }
    
    createBoard() {
        const board = document.getElementById('chessboard');
        board.innerHTML = '';
        
        for (let row = 8; row >= 1; row--) {
            for (let col = 1; col <= 8; col++) {
                const square = document.createElement('div');
                const file = String.fromCharCode(96 + col); // a-h
                square.className = `square ${(row + col) % 2 === 0 ? 'dark' : 'light'}`;
                square.dataset.square = `${file}${row}`;
                square.addEventListener('click', (e) => this.handleSquareClick(e));
                board.appendChild(square);
            }
        }
    }
    
    setupEventListeners() {
        document.getElementById('new-game').addEventListener('click', () => this.newGame());
        document.getElementById('ai-move').addEventListener('click', () => this.requestAIMove());
        document.getElementById('copy-fen').addEventListener('click', () => this.copyFEN());
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleSound());
        document.getElementById('flip-board').addEventListener('click', () => this.flipBoard());
        
        // New game action buttons
        document.getElementById('offer-draw').addEventListener('click', () => this.offerDraw());
        document.getElementById('resign').addEventListener('click', () => this.resign());
        
        // Move navigation buttons
        document.getElementById('first-move').addEventListener('click', () => this.navigateToMove(0));
        document.getElementById('prev-move').addEventListener('click', () => this.navigateToPrevMove());
        document.getElementById('next-move').addEventListener('click', () => this.navigateToNextMove());
        document.getElementById('last-move').addEventListener('click', () => this.navigateToLastMove());
        
        // Notes functionality
        document.getElementById('save-notes').addEventListener('click', () => this.saveNotes());
        document.getElementById('clear-notes').addEventListener('click', () => this.clearNotes());
        
        // Game mode selection
        document.querySelectorAll('input[name="mode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.gameMode = e.target.value;
                this.updateGameMode();
            });
        });
        
        // Player color selection
        document.querySelectorAll('input[name="player-color"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.playerColor = e.target.value;
                this.updatePlayerColor();
            });
        });
        
        // Game result popup buttons
        document.getElementById('new-game-popup').addEventListener('click', () => {
            this.closeResultPopup();
            this.newGame();
        });
        document.getElementById('close-result-popup').addEventListener('click', () => this.closeResultPopup());
        
        // Close popup when clicking overlay
        document.querySelector('.result-overlay').addEventListener('click', () => this.closeResultPopup());
        
        // Promotion modal
        document.querySelectorAll('.promotion-pieces .piece').forEach(piece => {
            piece.addEventListener('click', (e) => this.handlePromotion(e));
        });
    }
    
    flipBoard() {
        this.boardFlipped = !this.boardFlipped;
        const chessboard = document.getElementById('chessboard');
        chessboard.classList.toggle('flipped');
        
        // Update flip button
        const flipButton = document.getElementById('flip-board');
        flipButton.textContent = this.boardFlipped ? '⟲' : '⟲';
        flipButton.style.transform = this.boardFlipped ? 'rotate(180deg)' : 'rotate(0deg)';
    }
    
    toggleSound() {
        const enabled = this.sounds.toggle();
        const button = document.getElementById('sound-toggle');
        button.textContent = enabled ? 'Sound: ON' : 'Sound: OFF';
        
        if (enabled) {
            this.sounds.playMove(); // Test sound
        }
    }
    
    async loadGameState() {
        try {
            const response = await fetch('/api/game_state');
            this.gameState = await response.json();
            this.updateBoard();
            this.updateUI();
            this.updatePlayerTurn(); // Update player turn after loading state
        } catch (error) {
            console.error('Failed to load game state:', error);
        }
    }
    
    updateBoard() {
        if (!this.gameState) return;
        
        // Parse FEN to get piece positions
        const fen = this.gameState.fen;
        const boardState = fen.split(' ')[0];
        const rows = boardState.split('/');
        
        // Clear all squares
        document.querySelectorAll('.square').forEach(square => {
            square.innerHTML = '';
            square.removeAttribute('data-piece');
            square.classList.remove('selected', 'legal-move', 'legal-capture', 'last-move', 'check');
        });
        
        // Place pieces
        for (let row = 0; row < 8; row++) {
            let col = 0;
            for (let char of rows[row]) {
                if (char >= '1' && char <= '8') {
                    col += parseInt(char);
                } else {
                    const file = String.fromCharCode(97 + col); // a-h
                    const rank = 8 - row;
                    const square = document.querySelector(`[data-square="${file}${rank}"]`);
                    if (square && this.pieceSymbols[char]) {
                        const icon = document.createElement('i');
                        icon.className = this.pieceSymbols[char];
                        
                        // Add color class for white/black pieces
                        if (char === char.toUpperCase()) {
                            icon.classList.add('white-piece');
                        } else {
                            icon.classList.add('black-piece');
                        }
                        
                        square.appendChild(icon);
                        square.setAttribute('data-piece', char);
                    }
                    col++;
                }
            }
        }
        
        // Highlight check
        if (this.gameState.is_check) {
            this.highlightCheck();
        }
    }
    
    highlightCheck() {
        // Find the king in check
        const isWhiteTurn = this.gameState.turn === 'white';
        const kingPiece = isWhiteTurn ? 'K' : 'k';
        
        document.querySelectorAll('.square').forEach(square => {
            if (square.getAttribute('data-piece') === kingPiece) {
                square.classList.add('check');
            }
        });
    }
    
    async handleSquareClick(e) {
        if (this.gameMode === 'cvc') return; // No human interaction in computer vs computer
        if (this.gameMode === 'pvc' && !this.isPlayerTurn) return; // Wait for AI in player vs computer
        
        // Get the actual square element (in case we clicked on the icon inside)
        let square = e.target;
        if (square.tagName === 'I') {
            square = square.parentElement;
        }
        const squareId = square.dataset.square;
        
        if (!squareId) return; // Safety check
        
        if (this.selectedSquare === null) {
            // Select a square
            const piece = square.getAttribute('data-piece');
            if (piece && this.isPlayerPiece(piece)) {
                this.selectSquare(square);
            }
        } else {
            // Try to make a move
            if (square === this.selectedSquare) {
                // Deselect
                this.deselectSquare();
            } else {
                await this.attemptMove(this.selectedSquare.dataset.square, squareId);
            }
        }
    }
    
    isPlayerPiece(piece) {
        const isWhitePiece = 'KQRBNP'.includes(piece);
        const isBlackPiece = 'kqrbnp'.includes(piece);
        
        console.log('Checking piece:', piece, 'Player color:', this.playerColor, 'Current turn:', this.gameState?.turn, 'Mode:', this.gameMode);
        
        if (this.gameMode === 'pvp') return true; // Any piece in player vs player
        if (this.gameMode === 'pvc') {
            // In player vs computer, check if piece matches player's color
            if (this.playerColor === 'white') {
                return isWhitePiece;
            } else {
                return isBlackPiece;
            }
        }
        return false;
    }
    
    selectSquare(square) {
        this.deselectSquare();
        this.selectedSquare = square;
        square.classList.add('selected');
        this.showLegalMoves(square.dataset.square);
    }
    
    deselectSquare() {
        if (this.selectedSquare) {
            this.selectedSquare.classList.remove('selected');
            this.selectedSquare = null;
        }
        this.clearHighlights();
    }
    
    showLegalMoves(fromSquare) {
        if (!this.gameState.legal_moves) return;
        
        const legalMovesFromSquare = this.gameState.legal_moves.filter(move => 
            move.startsWith(fromSquare)
        );
        
        legalMovesFromSquare.forEach(move => {
            const toSquare = move.substring(2, 4);
            const targetSquare = document.querySelector(`[data-square="${toSquare}"]`);
            if (targetSquare) {
                if (targetSquare.getAttribute('data-piece')) {
                    targetSquare.classList.add('legal-capture');
                } else {
                    targetSquare.classList.add('legal-move');
                }
            }
        });
    }
    
    clearHighlights() {
        document.querySelectorAll('.square').forEach(square => {
            square.classList.remove('legal-move', 'legal-capture', 'last-move');
        });
    }
    
    async attemptMove(from, to) {
        console.log('Attempting move:', from, 'to', to); // Debug log
        
        // Check if it's a pawn promotion
        let move = from + to;
        
        try {
            const response = await fetch('/api/make_move', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ move })
            });
            
            const result = await response.json();
            console.log('Move result:', result); // Debug log
            
            if (result.success) {
                // Check if it was a capture
                const toSquare = document.querySelector(`[data-square="${to}"]`);
                const wasCapture = toSquare && toSquare.getAttribute('data-piece');
                
                // Save current state to history before updating
                this.gameHistory = this.gameHistory.slice(0, this.currentMoveIndex + 1);
                this.gameHistory.push(JSON.parse(JSON.stringify(result.game_state)));
                this.currentMoveIndex = this.gameHistory.length - 1;
                
                this.gameState = result.game_state;
                this.updateBoard();
                this.updateUI();
                this.updatePlayerTurn(); // Update player turn based on new game state
                this.addMoveToHistory(move);
                this.updateNavigationButtons();
                this.deselectSquare();
                
                // Play appropriate sophisticated sound
                if (result.game_state.is_checkmate || result.game_state.is_stalemate) {
                    this.sounds.playGameEnd();
                } else if (result.game_state.is_check) {
                    this.sounds.playCheck();
                } else if (this.isCastlingMove(move)) {
                    this.sounds.playCastle();
                } else if (this.isPromotionMove(move)) {
                    this.sounds.playPromotion();
                } else if (wasCapture) {
                    this.sounds.playCapture();
                } else {
                    this.sounds.playMove();
                }
                
                // Check for game ending and show popup
                if (result.game_state.is_checkmate) {
                    this.gameEnded = true;
                    const winner = result.game_state.turn === 'white' ? 'Black' : 'White';
                    const resultText = `${winner} wins by checkmate`;
                    const description = `${winner} has successfully checkmated the opponent's king. Game over!`;
                    setTimeout(() => {
                        this.showResultPopup(resultText, description, winner === 'White' ? '♔' : '♚');
                    }, 1000);
                } else if (result.game_state.is_stalemate) {
                    this.gameEnded = true;
                    const resultText = 'Draw by stalemate';
                    const description = 'The player has no legal moves but is not in check. The game is a draw.';
                    setTimeout(() => {
                        this.showResultPopup(resultText, description, '🤝');
                    }, 1000);
                } else if (result.game_state.is_insufficient_material) {
                    this.gameEnded = true;
                    const resultText = 'Draw by insufficient material';
                    const description = 'Neither player has enough pieces to checkmate. The game is a draw.';
                    setTimeout(() => {
                        this.showResultPopup(resultText, description, '🤝');
                    }, 1000);
                }
                
                // Check for check
                if (this.gameState.is_check) {
                    this.sounds.playCheck();
                }
                
                // Check for game end
                if (this.gameState.is_game_over) {
                    setTimeout(() => this.sounds.playGameEnd(), 500);
                }
                
                // Handle AI move in player vs computer mode
                if (this.gameMode === 'pvc' && !this.gameState.is_game_over) {
                    this.isPlayerTurn = false;
                    setTimeout(() => this.requestAIMove(), 1000);
                }
            } else {
                console.error('Invalid move:', result.error);
                this.deselectSquare();
            }
        } catch (error) {
            console.error('Move request failed:', error);
            this.deselectSquare();
        }
    }
    
    async requestAIMove() {
        if (this.gameState.is_game_over) return;
        
        const aiButton = document.getElementById('ai-move');
        const originalText = aiButton.textContent;
        aiButton.disabled = true;
        aiButton.classList.add('ai-thinking');
        aiButton.textContent = '🤖 Thinking...';
        
        // Show thinking indicator
        const status = document.getElementById('status');
        const originalStatus = status.textContent;
        status.textContent = '🧠 AI is analyzing position...';
        
        try {
            const response = await fetch('/api/ai_move', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.gameState = result.game_state;
                this.updateBoard();
                this.updateUI();
                this.updatePlayerTurn(); // Update player turn after AI move
                this.addMoveToHistory(result.move);
                this.highlightLastMove(result.move);
                
                // Add move animation
                this.animateMove(result.move);
                
                status.textContent = '✅ AI move completed!';
                
                setTimeout(() => {
                    if (status.textContent.includes('AI move completed')) {
                        status.textContent = this.gameState.is_check ? 'Check!' : 'Your turn';
                    }
                }, 2000);
                
                // Continue AI moves in computer vs computer mode
                if (this.gameMode === 'cvc' && !this.gameState.is_game_over) {
                    setTimeout(() => this.requestAIMove(), 2000);
                }
                
                // In PvC mode, if it's still AI's turn (shouldn't happen), continue
                if (this.gameMode === 'pvc' && !this.isPlayerTurn && !this.gameState.is_game_over) {
                    setTimeout(() => this.requestAIMove(), 1000);
                }
            } else {
                console.error('AI move failed:', result.error);
                status.textContent = '❌ AI move failed';
            }
        } catch (error) {
            console.error('AI move request failed:', error);
            status.textContent = '🔌 Connection error';
        }
        
        aiButton.disabled = false;
        aiButton.classList.remove('ai-thinking');
        aiButton.textContent = originalText;
    }
    
    animateMove(move) {
        const from = move.substring(0, 2);
        const to = move.substring(2, 4);
        
        const fromSquare = document.querySelector(`[data-square="${from}"]`);
        const toSquare = document.querySelector(`[data-square="${to}"]`);
        
        if (toSquare && toSquare.getAttribute('data-piece')) {
            toSquare.classList.add('piece-moving');
            setTimeout(() => {
                toSquare.classList.remove('piece-moving');
            }, 600);
        }
    }
    
    highlightLastMove(move) {
        this.clearHighlights();
        const from = move.substring(0, 2);
        const to = move.substring(2, 4);
        
        const fromSquare = document.querySelector(`[data-square="${from}"]`);
        const toSquare = document.querySelector(`[data-square="${to}"]`);
        
        if (fromSquare) fromSquare.classList.add('last-move');
        if (toSquare) toSquare.classList.add('last-move');
    }
    
    addMoveToHistory(move) {
        this.moveHistory.push(move);
        this.updateMoveHistory();
    }
    
    updateMoveHistory() {
        const movesList = document.getElementById('moves-list');
        movesList.innerHTML = '';
        
        for (let i = 0; i < this.moveHistory.length; i += 2) {
            const moveNumber = Math.floor(i / 2) + 1;
            const whiteMove = this.moveHistory[i] || '';
            const blackMove = this.moveHistory[i + 1] || '';
            
            const movePair = document.createElement('div');
            movePair.className = 'move-pair';
            movePair.innerHTML = `
                <span class="move-number">${moveNumber}.</span>
                <span class="white-move">${whiteMove}</span>
                <span class="black-move">${blackMove}</span>
            `;
            movesList.appendChild(movePair);
        }
        
        movesList.scrollTop = movesList.scrollHeight;
    }
    
    updateUI() {
        if (!this.gameState) return;
        
        // Update move counter
        this.moveCount = Math.floor(this.moveHistory.length / 2) + (this.moveHistory.length % 2);
        const moveCountElement = document.getElementById('move-count');
        if (moveCountElement) {
            moveCountElement.textContent = this.moveCount;
        }
        
        // Update turn indicator
        const turnElement = document.getElementById('turn');
        if (this.gameState.is_game_over) {
            if (this.gameState.is_checkmate) {
                const winner = this.gameState.turn === 'white' ? 'Black' : 'White';
                turnElement.textContent = `Game Over - ${winner} wins by checkmate!`;
                this.showGameEndAnimation(winner);
            } else if (this.gameState.is_stalemate) {
                turnElement.textContent = 'Game Over - Stalemate!';
            } else {
                turnElement.textContent = 'Game Over';
            }
        } else {
            const turn = this.gameState.turn.charAt(0).toUpperCase() + this.gameState.turn.slice(1);
            turnElement.textContent = `${turn} to move`;
        }
        
        // Update status
        const statusElement = document.getElementById('status');
        if (this.gameState.is_check && !statusElement.textContent.includes('AI')) {
            statusElement.textContent = 'Check!';
            statusElement.style.color = '#ff6b6b';
        } else if (!statusElement.textContent.includes('AI') && !statusElement.textContent.includes('move')) {
            statusElement.textContent = '';
            statusElement.style.color = '#b1a896';
        }
        
        // Update FEN
        document.getElementById('fen-input').value = this.gameState.fen;
        
        // Update game status
        const gameStatus = document.getElementById('game-status');
        if (gameStatus) {
            if (this.gameState.is_game_over) {
                gameStatus.textContent = 'Game Over';
            } else if (this.gameState.is_check) {
                gameStatus.textContent = 'Check';
            } else {
                gameStatus.textContent = 'In Progress';
            }
        }
    }
    
    showGameEndAnimation(winner) {
        // Add some celebration animation
        const chessboard = document.querySelector('.chessboard');
        chessboard.style.animation = 'borderGlow 0.5s ease-in-out 3';
        
        setTimeout(() => {
            chessboard.style.animation = '';
        }, 1500);
    }
    
    updateGameMode() {
        const aiButton = document.getElementById('ai-move');
        const colorSection = document.getElementById('player-color-section');
        
        switch (this.gameMode) {
            case 'pvp':
                aiButton.style.display = 'block';
                colorSection.style.display = 'none';
                this.isPlayerTurn = true;
                break;
            case 'pvc':
                aiButton.style.display = 'block';
                colorSection.style.display = 'block';
                this.updatePlayerTurn();
                // Start AI move if it's AI's turn
                if (this.gameState && !this.isPlayerTurn && !this.gameState.is_game_over) {
                    setTimeout(() => this.requestAIMove(), 1000);
                }
                break;
            case 'cvc':
                aiButton.style.display = 'none';
                colorSection.style.display = 'none';
                this.isPlayerTurn = false;
                // Start computer vs computer
                if (this.gameState && !this.gameState.is_game_over) {
                    setTimeout(() => this.requestAIMove(), 1000);
                }
                break;
        }
    }
    
    updatePlayerTurn() {
        if (this.gameMode === 'pvc' && this.gameState) {
            // Player's turn = current turn matches player's color
            this.isPlayerTurn = this.gameState.turn === this.playerColor;
        } else {
            this.isPlayerTurn = true;
        }
    }
    
    updatePlayerColor() {
        if (this.gameMode === 'pvc') {
            this.updatePlayerTurn();
            // If it's now AI's turn after color change, make AI move
            if (!this.isPlayerTurn && !this.gameState.is_game_over) {
                setTimeout(() => this.requestAIMove(), 1000);
            }
        }
    }
    
    async newGame() {
        try {
            const response = await fetch('/api/reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.gameState = result.game_state;
                this.moveHistory = [];
                this.capturedPieces = { white: [], black: [] };
                
                // Reset new properties
                this.gameHistory = [JSON.parse(JSON.stringify(result.game_state))];
                this.currentMoveIndex = 0;
                this.gameEnded = false;
                this.gameResult = null;
                this.gameStartTime = Date.now();
                this.gameDuration = 0;
                
                this.updateBoard();
                this.updateUI();
                this.updateMoveHistory();
                this.updateNavigationButtons();
                this.deselectSquare();
                this.isPlayerTurn = true;
                
                // Update game mode after reset
                this.updateGameMode();
            }
        } catch (error) {
            console.error('Failed to start new game:', error);
        }
    }
    
    copyFEN() {
        const fenInput = document.getElementById('fen-input');
        fenInput.select();
        fenInput.setSelectionRange(0, 99999); // For mobile devices
        
        try {
            document.execCommand('copy');
            const copyButton = document.getElementById('copy-fen');
            const originalText = copyButton.textContent;
            copyButton.textContent = '✅ Copied!';
            copyButton.style.background = 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
            
            setTimeout(() => {
                copyButton.textContent = originalText;
                copyButton.style.background = '';
            }, 2000);
            
            // Show status message
            const status = document.getElementById('status');
            const originalStatus = status.textContent;
            status.textContent = 'FEN copied to clipboard!';
            setTimeout(() => {
                if (status.textContent.includes('FEN copied')) {
                    status.textContent = originalStatus;
                }
            }, 2000);
            
        } catch (err) {
            console.error('Failed to copy: ', err);
            const status = document.getElementById('status');
            status.textContent = 'Failed to copy FEN';
        }
    }
    
    handlePromotion(e) {
        // Handle pawn promotion (simplified for this demo)
        const piece = e.target.dataset.piece;
        document.getElementById('promotion-modal').style.display = 'none';
        // In a full implementation, you would complete the promotion move here
    }
    
    // New Methods for Enhanced Features
    
    offerDraw() {
        if (this.gameEnded) return;
        
        const result = confirm('Are you sure you want to offer a draw?');
        if (result) {
            this.gameEnded = true;
            this.gameResult = 'Draw by agreement';
            document.getElementById('status').textContent = 'Draw offered and accepted';
            document.getElementById('game-status').textContent = 'Draw';
            this.sounds.playDraw(); // Use new sophisticated draw sound
            
            // Show result popup
            setTimeout(() => {
                this.showResultPopup(
                    'Draw by agreement', 
                    'Both players have agreed to end the game in a draw. Well played!', 
                    '🤝'
                );
            }, 500);
        }
    }
    
    resign() {
        if (this.gameEnded) return;
        
        const currentPlayer = this.gameState ? (this.gameState.turn === 'white' ? 'White' : 'Black') : 'Current player';
        const result = confirm(`Are you sure you want to resign as ${currentPlayer}?`);
        
        if (result) {
            this.gameEnded = true;
            const winner = this.gameState.turn === 'white' ? 'Black' : 'White';
            this.gameResult = `${winner} wins by resignation`;
            document.getElementById('status').textContent = `${currentPlayer} resigned. ${winner} wins!`;
            document.getElementById('game-status').textContent = `${winner} wins`;
            this.sounds.playGameEnd(); // Use sophisticated game end sound for resignation
            
            // Show result popup
            setTimeout(() => {
                this.showResultPopup(
                    `${winner} Wins!`, 
                    `${currentPlayer} has resigned. ${winner} wins the game!`, 
                    winner === 'White' ? '♔' : '♚'
                );
            }, 500);
        }
    }
    
    navigateToMove(moveIndex) {
        if (this.gameHistory.length === 0) return;
        
        moveIndex = Math.max(0, Math.min(moveIndex, this.gameHistory.length - 1));
        this.currentMoveIndex = moveIndex;
        
        if (moveIndex < this.gameHistory.length) {
            this.gameState = JSON.parse(JSON.stringify(this.gameHistory[moveIndex]));
            this.updateBoard();
            this.updateUI();
            this.updateNavigationButtons();
            
            const status = document.getElementById('status');
            if (moveIndex === this.gameHistory.length - 1) {
                status.textContent = 'Current position';
            } else {
                status.textContent = `Viewing move ${moveIndex + 1} of ${this.gameHistory.length}`;
            }
        }
    }
    
    navigateToPrevMove() {
        if (this.currentMoveIndex > 0) {
            this.navigateToMove(this.currentMoveIndex - 1);
        }
    }
    
    navigateToNextMove() {
        if (this.currentMoveIndex < this.gameHistory.length - 1) {
            this.navigateToMove(this.currentMoveIndex + 1);
        }
    }
    
    navigateToLastMove() {
        if (this.gameHistory.length > 0) {
            this.navigateToMove(this.gameHistory.length - 1);
        }
    }
    
    updateNavigationButtons() {
        const firstBtn = document.getElementById('first-move');
        const prevBtn = document.getElementById('prev-move');
        const nextBtn = document.getElementById('next-move');
        const lastBtn = document.getElementById('last-move');
        
        firstBtn.disabled = this.currentMoveIndex <= 0;
        prevBtn.disabled = this.currentMoveIndex <= 0;
        nextBtn.disabled = this.currentMoveIndex >= this.gameHistory.length - 1;
        lastBtn.disabled = this.currentMoveIndex >= this.gameHistory.length - 1;
    }
    
    saveNotes() {
        const notesTextarea = document.getElementById('notes');
        this.gameNotes = notesTextarea.value;
        
        // Save to localStorage
        localStorage.setItem('chessGameNotes', this.gameNotes);
        
        // Show confirmation
        const status = document.getElementById('status');
        const originalText = status.textContent;
        status.textContent = 'Notes saved!';
        setTimeout(() => {
            status.textContent = originalText;
        }, 2000);
    }
    
    clearNotes() {
        const result = confirm('Are you sure you want to clear all notes?');
        if (result) {
            document.getElementById('notes').value = '';
            this.gameNotes = '';
            localStorage.removeItem('chessGameNotes');
        }
    }
    
    loadNotes() {
        const savedNotes = localStorage.getItem('chessGameNotes');
        if (savedNotes) {
            this.gameNotes = savedNotes;
            document.getElementById('notes').value = savedNotes;
        }
    }
    
    // Helper methods for detecting special moves
    isCastlingMove(move) {
        // Castling moves are king moves of 2 squares
        if (move.length !== 4) return false;
        
        const from = move.substring(0, 2);
        const to = move.substring(2, 4);
        
        // Check if king moved 2 squares horizontally
        const fromFile = from.charCodeAt(0);
        const toFile = to.charCodeAt(0);
        const fromRank = from.charAt(1);
        const toRank = to.charAt(1);
        
        // Same rank, 2 squares horizontal movement
        return fromRank === toRank && Math.abs(fromFile - toFile) === 2;
    }
    
    isPromotionMove(move) {
        // Promotion moves are longer than 4 characters or end in promotion rank
        return move.length > 4 || (move.charAt(3) === '8' || move.charAt(3) === '1');
    }
    
    // Game Result Popup Methods
    showResultPopup(result, description, icon = '🏆') {
        // Calculate game duration
        if (this.gameStartTime) {
            this.gameDuration = Date.now() - this.gameStartTime;
        }
        
        const popup = document.getElementById('game-result-popup');
        const resultIcon = document.getElementById('result-icon');
        const resultTitle = document.getElementById('result-title');
        const resultDescription = document.getElementById('result-description');
        const totalMoves = document.getElementById('total-moves');
        const gameDuration = document.getElementById('game-duration');
        const gameResultFinal = document.getElementById('game-result-final');
        
        // Set content
        resultIcon.textContent = icon;
        resultTitle.textContent = this.getResultTitle(result);
        resultDescription.textContent = description;
        totalMoves.textContent = Math.floor(this.moveCount / 2) + 1; // Full moves (both players)
        gameDuration.textContent = this.formatDuration(this.gameDuration);
        gameResultFinal.textContent = result;
        
        // Set styling based on result type
        popup.className = 'game-result-modal';
        if (result.toLowerCase().includes('white wins')) {
            popup.classList.add(this.playerColor === 'white' ? 'result-win' : 'result-loss');
        } else if (result.toLowerCase().includes('black wins')) {
            popup.classList.add(this.playerColor === 'black' ? 'result-win' : 'result-loss');
        } else {
            popup.classList.add('result-draw');
        }
        
        // Show popup with animation
        popup.style.display = 'flex';
        setTimeout(() => {
            popup.classList.add('show');
        }, 10);
    }
    
    closeResultPopup() {
        const popup = document.getElementById('game-result-popup');
        popup.classList.remove('show');
        setTimeout(() => {
            popup.style.display = 'none';
        }, 300);
    }
    
    getResultTitle(result) {
        if (result.toLowerCase().includes('checkmate')) {
            return '🏁 Checkmate!';
        } else if (result.toLowerCase().includes('stalemate')) {
            return '🤝 Stalemate!';
        } else if (result.toLowerCase().includes('draw')) {
            return '🤝 Draw!';
        } else if (result.toLowerCase().includes('resignation')) {
            return '🏃 Resignation!';
        } else if (result.toLowerCase().includes('wins')) {
            return '🏆 Victory!';
        } else {
            return '🏁 Game Over!';
        }
    }
    
    formatDuration(milliseconds) {
        if (!milliseconds) return '--:--';
        
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChessGame();
});
