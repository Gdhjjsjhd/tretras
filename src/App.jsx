import { useEffect, useState } from 'react';
import './App.css';

const Tetris = () => {
    const width = 10;
    const height = 20;
    const gridSize = width * height;

    const pieces = {
        I: { shape: [[1, 1, 1, 1]], color: 'cyan' },
        O: { shape: [[1, 1], [1, 1]], color: 'blue' },
        T: { shape: [[0, 1, 0], [1, 1, 1]], color: 'orange' },
        S: { shape: [[0, 1, 1], [1, 1, 0]], color: 'yellow' },
        Z: { shape: [[1, 1, 0], [0, 1, 1]], color: 'green' },
        J: { shape: [[1, 0, 0], [1, 1, 1]], color: 'purple' },
        L: { shape: [[0, 0, 1], [1, 1, 1]], color: 'red' }
    };

    const getRandomPiece = () => {
        const values = Object.values(pieces);
        const randomPiece = values[Math.floor(Math.random() * values.length)];
        return {
            shape: randomPiece.shape,
            color: randomPiece.color,
            position: 4,
            rotation: 0
        };
    };

    const [board, setBoard] = useState(Array(gridSize).fill(0));
    const [currentPiece, setCurrentPiece] = useState(getRandomPiece());
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);

    const rotatePiece = (shape) => {
        const rows = shape.length;
        const cols = shape[0].length;
        const rotated = Array(cols).fill(0).map(() => Array(rows).fill(0));

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                rotated[x][rows - 1 - y] = shape[y][x];
            }
        }

        return rotated;
    };

    const checkCollision = (shape, position, boardState) => {
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (!shape[y][x]) continue;

                const newX = (position % width) + x;
                const newY = Math.floor(position / width) + y;

                if (newX < 0 || newX >= width || newY >= height) {
                    return true;
                }

                if (newY >= 0 && boardState[newY * width + newX]) {
                    return true;
                }
            }
        }

        return false;
    };

    const fixPieceAndUpdateBoard = (piece, boardState) => {
        const newBoard = [...boardState];

        piece.shape.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (!cell) return;
                const index = piece.position + x + y * width;
                if (index >= 0 && index < gridSize) {
                    newBoard[index] = piece.color;
                }
            });
        });

        let linesCleared = 0;
        for (let row = height - 1; row >= 0; row--) {
            const rowStart = row * width;
            const isFullLine = newBoard.slice(rowStart, rowStart + width).every((cell) => cell);

            if (isFullLine) {
                newBoard.splice(rowStart, width);
                newBoard.unshift(...Array(width).fill(0));
                linesCleared += 1;
                row += 1; // recheck same row index after shifting rows down
            }
        }

        if (linesCleared > 0) {
            setScore((prevScore) => prevScore + linesCleared * 50);
        }

        return newBoard;
    };

    useEffect(() => {
        const interval = setInterval(() => {
            if (gameOver) return;

            setCurrentPiece((previous) => {
                const nextPosition = previous.position + width;

                if (checkCollision(previous.shape, nextPosition, board)) {
                    const updatedBoard = fixPieceAndUpdateBoard(previous, board);
                    setBoard(updatedBoard);

                    if (previous.position < width) {
                        setGameOver(true);
                        return previous;
                    }

                    return getRandomPiece();
                }

                return { ...previous, position: nextPosition };
            });
        }, 500);

        return () => clearInterval(interval);
    }, [board, gameOver]);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (gameOver) return;

            setCurrentPiece((previous) => {
                switch (event.key) {
                    case 'ArrowLeft':
                        if (!checkCollision(previous.shape, previous.position - 1, board)) {
                            return { ...previous, position: previous.position - 1 };
                        }
                        break;
                    case 'ArrowRight':
                        if (!checkCollision(previous.shape, previous.position + 1, board)) {
                            return { ...previous, position: previous.position + 1 };
                        }
                        break;
                    case 'ArrowDown':
                        if (!checkCollision(previous.shape, previous.position + width, board)) {
                            return { ...previous, position: previous.position + width };
                        }
                        break;
                    case 'ArrowUp':
                        const rotatedShape = rotatePiece(previous.shape);
                        if (!checkCollision(rotatedShape, previous.position, board)) {
                            return {
                                ...previous,
                                shape: rotatedShape,
                                rotation: (previous.rotation + 1) % 4
                            };
                        }
                        break;
                    default:
                        break;
                }

                return previous;
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [board, gameOver]);

    const drawBoard = () => {
        const displayBoard = [...board];

        currentPiece.shape.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (!cell) return;
                const index = currentPiece.position + x + y * width;
                if (index >= 0 && index < gridSize) {
                    displayBoard[index] = currentPiece.color;
                }
            });
        });

        return displayBoard.map((cell, index) => (
            <div
                key={index}
                className={`cell ${cell ? 'filled' : ''}`}
                style={{ backgroundColor: cell || 'white' }}
            />
        ));
    };

    return (
        <div className="tetris">
            <h1>Tetris</h1>
            <div className="score">Score: {score}</div>
            {gameOver && <div className="game-over">Game Over</div>}
            <div className="board" style={{ gridTemplateColumns: `repeat(${width}, 30px)` }}>
                {drawBoard()}
            </div>
        </div>
    );
};

export default Tetris;