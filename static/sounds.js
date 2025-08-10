// Sophisticated Chess Sounds using Web Audio API
class ChessSounds {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.initAudio();
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.log('Web Audio API not supported');
            this.enabled = false;
        }
    }
    
    // Advanced tone creation with envelope and filtering
    createAdvancedTone(config) {
        if (!this.enabled || !this.audioContext) return;
        
        try {
            const { frequency, duration, type = 'sine', volume = 0.3, attack = 0.01, decay = 0.1, sustain = 0.7, release = 0.2 } = config;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filterNode = this.audioContext.createBiquadFilter();
            
            // Connect nodes
            oscillator.connect(filterNode);
            filterNode.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Configure oscillator
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            // Configure filter for warmer sound
            filterNode.type = 'lowpass';
            filterNode.frequency.value = frequency * 2;
            filterNode.Q.value = 1;
            
            // ADSR Envelope
            const now = this.audioContext.currentTime;
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(volume, now + attack);
            gainNode.gain.linearRampToValueAtTime(volume * sustain, now + attack + decay);
            gainNode.gain.setValueAtTime(volume * sustain, now + duration - release);
            gainNode.gain.linearRampToValueAtTime(0, now + duration);
            
            oscillator.start(now);
            oscillator.stop(now + duration);
        } catch (error) {
            console.log('Error playing sound:', error);
        }
    }
    
    // Create layered sound with multiple frequencies
    createLayeredSound(frequencies, duration, type = 'sine', volume = 0.2) {
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                this.createAdvancedTone({
                    frequency: freq,
                    duration: duration,
                    type: type,
                    volume: volume / frequencies.length,
                    attack: 0.005,
                    decay: 0.05,
                    sustain: 0.8,
                    release: duration * 0.3
                });
            }, index * 10);
        });
    }
    
    // Sophisticated piece movement sound - subtle wooden click
    playMove() {
        // Layer multiple frequencies to simulate wooden piece on board
        this.createLayeredSound([
            200,  // Bass thump (board)
            400,  // Mid (piece body)
            800,  // High (click)
            1600  // Brightness
        ], 0.15, 'triangle', 0.25);
        
        // Add subtle noise burst for realism
        setTimeout(() => {
            this.createAdvancedTone({
                frequency: 2000,
                duration: 0.03,
                type: 'sawtooth',
                volume: 0.08,
                attack: 0.001,
                decay: 0.029,
                sustain: 0.1,
                release: 0.01
            });
        }, 10);
    }
    
    // Capture sound - more dramatic with wooden impact
    playCapture() {
        // Sharp impact sound
        this.createLayeredSound([
            150,  // Deep thump
            300,  // Body
            600,  // Impact
            1200, // Sharp click
            2400  // Brightness
        ], 0.25, 'sawtooth', 0.35);
        
        // Add second layer for captured piece falling
        setTimeout(() => {
            this.createAdvancedTone({
                frequency: 400,
                duration: 0.2,
                type: 'triangle',
                volume: 0.15,
                attack: 0.01,
                decay: 0.19,
                sustain: 0.1,
                release: 0.05
            });
        }, 50);
    }
    
    // Check sound - tense, alerting
    playCheck() {
        // Rising tone sequence for tension
        const checkNotes = [659, 784, 988]; // E, G, B
        checkNotes.forEach((note, index) => {
            setTimeout(() => {
                this.createAdvancedTone({
                    frequency: note,
                    duration: 0.15,
                    type: 'triangle',
                    volume: 0.3,
                    attack: 0.005,
                    decay: 0.02,
                    sustain: 0.9,
                    release: 0.1
                });
            }, index * 80);
        });
    }
    
    // Checkmate/Game end - triumphant chord progression
    playGameEnd() {
        // Play a beautiful chord progression
        const chord1 = [523, 659, 784]; // C Major
        const chord2 = [587, 740, 880]; // D Major  
        const chord3 = [523, 659, 784, 1047]; // C Major octave
        
        // First chord
        chord1.forEach((note, index) => {
            setTimeout(() => {
                this.createAdvancedTone({
                    frequency: note,
                    duration: 0.4,
                    type: 'sine',
                    volume: 0.25,
                    attack: 0.02,
                    decay: 0.05,
                    sustain: 0.8,
                    release: 0.3
                });
            }, index * 20);
        });
        
        // Second chord
        setTimeout(() => {
            chord2.forEach((note, index) => {
                setTimeout(() => {
                    this.createAdvancedTone({
                        frequency: note,
                        duration: 0.4,
                        type: 'sine',
                        volume: 0.25,
                        attack: 0.02,
                        decay: 0.05,
                        sustain: 0.8,
                        release: 0.3
                    });
                }, index * 20);
            });
        }, 400);
        
        // Final chord
        setTimeout(() => {
            chord3.forEach((note, index) => {
                setTimeout(() => {
                    this.createAdvancedTone({
                        frequency: note,
                        duration: 0.8,
                        type: 'sine',
                        volume: 0.3,
                        attack: 0.03,
                        decay: 0.1,
                        sustain: 0.7,
                        release: 0.4
                    });
                }, index * 25);
            });
        }, 800);
    }
    
    // Castle sound - special move sound
    playCastle() {
        // Two piece movement sounds in quick succession
        this.playMove();
        setTimeout(() => this.playMove(), 100);
    }
    
    // Promotion sound - ascending celebratory notes
    playPromotion() {
        const promotionNotes = [523, 659, 784, 1047, 1319]; // C, E, G, C, E
        promotionNotes.forEach((note, index) => {
            setTimeout(() => {
                this.createAdvancedTone({
                    frequency: note,
                    duration: 0.2,
                    type: 'triangle',
                    volume: 0.25,
                    attack: 0.01,
                    decay: 0.03,
                    sustain: 0.8,
                    release: 0.15
                });
            }, index * 100);
        });
    }
    
    // Draw sound - neutral, peaceful resolution
    playDraw() {
        // Gentle, peaceful chord
        const drawChord = [440, 554, 659]; // A, C#, E (A Major)
        drawChord.forEach((note, index) => {
            setTimeout(() => {
                this.createAdvancedTone({
                    frequency: note,
                    duration: 0.8,
                    type: 'sine',
                    volume: 0.2,
                    attack: 0.1,
                    decay: 0.1,
                    sustain: 0.7,
                    release: 0.5
                });
            }, index * 30);
        });
    }
    
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

// Export for use in main chess.js
window.ChessSounds = ChessSounds;
