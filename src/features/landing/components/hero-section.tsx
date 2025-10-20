"use client";

import { useEffect, useRef } from 'react';
import { PlayCircle } from 'lucide-react';
import RequestCallbackModal from './request-callback-modal';
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const tempCtx = canvas.getContext('2d');
        if (!tempCtx) return;

        const ctx: CanvasRenderingContext2D = tempCtx;
        const safeCanvas: HTMLCanvasElement = canvas;
        const particlesArray: Particle[] = [];
        let animationFrameId: number;

        const setCanvasDimensions = () => {
            const dpr = window.devicePixelRatio || 1;
            const rect = safeCanvas.getBoundingClientRect();
            safeCanvas.width = rect.width * dpr;
            safeCanvas.height = rect.height * dpr;
            ctx.scale(dpr, dpr);
        };

        class Particle {
            x: number;
            y: number;
            directionX: number;
            directionY: number;
            size: number;
            color: string;

            constructor(x: number, y: number, directionX: number, directionY: number, size: number, color: string) {
                this.x = x;
                this.y = y;
                this.directionX = directionX;
                this.directionY = directionY;
                this.size = size;
                this.color = color;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
                ctx.fillStyle = 'rgba(147, 197, 253, 0.5)';
                ctx.fill();
            }

            update() {
                if (this.x > safeCanvas.clientWidth || this.x < 0) {
                    this.directionX = -this.directionX;
                }
                if (this.y > safeCanvas.clientHeight || this.y < 0) {
                    this.directionY = -this.directionY;
                }
                this.x += this.directionX;
                this.y += this.directionY;
                this.draw();
            }
        }

        function init() {
            setCanvasDimensions();
            particlesArray.length = 0;
            const numberOfParticles = (safeCanvas.clientWidth * safeCanvas.clientHeight) / 9000;
            for (let i = 0; i < numberOfParticles; i++) {
                const size = (Math.random() * 2) + 1;
                const x = (Math.random() * ((safeCanvas.clientWidth - size * 2) - (size * 2)) + size * 2);
                const y = (Math.random() * ((safeCanvas.clientHeight - size * 2) - (size * 2)) + size * 2);
                const directionX = (Math.random() * 0.2) - 0.1;
                const directionY = (Math.random() * 0.2) - 0.1;
                const color = '#93C5FD';
                particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
            }
        }

        function animate() {
            ctx.clearRect(0, 0, safeCanvas.clientWidth, safeCanvas.clientHeight);
            for (let i = 0; i < particlesArray.length; i++) {
                const particle = particlesArray[i];
                if (particle) {
                    particle.update();
                }
            }
            connect();
            animationFrameId = requestAnimationFrame(animate);
        }

        function connect() {
            for (let a = 0; a < particlesArray.length; a++) {
                const particleA = particlesArray[a];
                if (!particleA) continue;
                for (let b = a; b < particlesArray.length; b++) {
                    const particleB = particlesArray[b];
                    if (!particleB) continue;
                    const distance = ((particleA.x - particleB.x) * (particleA.x - particleB.x))
                        + ((particleA.y - particleB.y) * (particleA.y - particleB.y));
                    if (distance < (safeCanvas.clientWidth / 7) * (safeCanvas.clientHeight / 7)) {
                        const opacityValue = 1 - (distance / 20000);
                        ctx.strokeStyle = `rgba(147, 197, 253, ${opacityValue})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(particleA.x, particleA.y);
                        ctx.lineTo(particleB.x, particleB.y);
                        ctx.stroke();
                    }
                }
            }
        }

        const handleResize = () => {
            cancelAnimationFrame(animationFrameId);
            init();
            animate();
        };

        window.addEventListener('resize', handleResize);

        init();
        animate();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return (
        <section className="relative bg-background pt-12 md:pt-20 pb-16 md:pb-28 overflow-hidden">
            <div className="md:container mx-auto px-4 md:px-6 text-center relative z-10">
                <h1 className="text-4xl md:text-6xl font-extrabold text-foreground leading-tight">
                    The Simple Way to Manage Your Rentals
                </h1>
                <p className="mt-4 md:mt-6 text-base md:text-lg text-muted-foreground max-w-3xl mx-auto">
                    One easy-to-use tool to track properties, tenants, and rent payments. Run your rental business without the usual stress.
                </p>
                <div className="mt-6 md:mt-10 flex flex-wrap justify-center items-center gap-3 md:gap-4">
                    <Button asChild>
                        <Link href="/auth">
                            Start Your Free Trial
                        </Link>
                    </Button>
                    <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" className="bg-secondary text-secondary-foreground font-semibold px-4 md:px-6 py-2 md:py-3 rounded-lg hover:bg-secondary/80 transition duration-300 text-base md:text-lg inline-flex items-center gap-2">
                        <PlayCircle className="w-4 md:w-5 h-4 md:h-5" /> How It Works
                    </a>
                    <RequestCallbackModal>
                        <button className="bg-transparent border border-foreground/20 text-foreground font-semibold px-4 md:px-6 py-2 md:py-3 rounded-lg hover:bg-accent transition duration-300 text-base md:text-lg">
                            Request a Callback
                        </button>
                    </RequestCallbackModal>
                </div>
            </div>
            <div className="absolute top-0 left-0 w-full h-full z-0">
                <canvas ref={canvasRef} className="w-full h-full" style={{ width: '100%', height: '100%' }}></canvas>
            </div>
        </section>
    );
}