"use client";
import React, { useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Building2,
  Users,
  CreditCard,
  Wrench,
  MessageSquare,
  LayoutGrid,
  TrendingUp,
  History,
  KeyRound,
  Percent,
  PlayCircle,
} from 'lucide-react';

// Main Landing Page Component
export default function PropertyManagementLandingPage() {
  const canvasRef = useRef(null);

  // useEffect for handling the canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particlesArray;

    // Set canvas dimensions
    const setCanvasDimensions = () => {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
    };

    // Particle class
    class Particle {
      constructor(x, y, directionX, directionY, size, color) {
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
        ctx.fillStyle = 'rgba(147, 197, 253, 0.5)'; // A lighter, semi-transparent blue
        ctx.fill();
      }

      update() {
        if (this.x > canvas.clientWidth || this.x < 0) {
          this.directionX = -this.directionX;
        }
        if (this.y > canvas.clientHeight || this.y < 0) {
          this.directionY = -this.directionY;
        }
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
      }
    }
    
    // Create particle array
    function init() {
        setCanvasDimensions(); // Set initial size
        particlesArray = [];
        const numberOfParticles = (canvas.clientWidth * canvas.clientHeight) / 9000;
        for (let i = 0; i < numberOfParticles; i++) {
            const size = (Math.random() * 2) + 1;
            const x = (Math.random() * ((canvas.clientWidth - size * 2) - (size * 2)) + size * 2);
            const y = (Math.random() * ((canvas.clientHeight - size * 2) - (size * 2)) + size * 2);
            const directionX = (Math.random() * .2) - .1;
            const directionY = (Math.random() * .2) - .1;
            const color = '#93C5FD';
            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }

    // Animation loop
    function animate() {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connect();
      animationFrameId = requestAnimationFrame(animate);
    }

    // Draw lines between particles
    function connect() {
        let opacityValue = 1;
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                const distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                               + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                if (distance < (canvas.clientWidth / 7) * (canvas.clientHeight / 7)) {
                    opacityValue = 1 - (distance / 20000);
                    ctx.strokeStyle = `rgba(147, 197, 253, ${opacityValue})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    // Resize event listener
    const handleResize = () => {
        cancelAnimationFrame(animationFrameId);
        init();
        animate();
    };

    window.addEventListener('resize', handleResize);

    // Initial setup and start animation
    init();
    animate();

    // Cleanup function
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []); // Empty dependency array ensures this runs only once on mount


  const features = [
     {
      icon: <Building2 className="w-8 h-8 text-primary" />,
      title: 'See All Your Properties',
      description: 'Keep track of all your properties and units in one simple, organized place, from single homes to apartment buildings.',
    },
    {
      icon: <LayoutGrid className="w-8 h-8 text-primary" />,
      title: 'Track Empty & Occupied Units',
      description: 'Instantly see which units are available or filled. This helps you fill empty spots faster and earn more rental income.',
    },
    {
      icon: <Users className="w-8 h-8 text-primary" />,
      title: 'Organize Tenant Information',
      description: 'Keep all tenant details, lease papers, and payment history stored securely. Find any information you need in seconds.',
    },
    {
      icon: <CreditCard className="w-8 h-8 text-primary" />,
      title: 'Automate Rent Collection',
      description: 'Stop chasing rent. Send automatic reminders and let tenants pay online. Easily see who has paid and who is late.',
    },
    {
      icon: <Wrench className="w-8 h-8 text-primary" />,
      title: 'Manage Maintenance Easily',
      description: 'Let tenants report repair needs online. You can track every issue from the moment it\'s reported until the job is done.',
    },
    {
      icon: <MessageSquare className="w-8 h-8 text-primary" />,
      title: 'Communicate via SMS',
      description: 'Send automatic payment reminders, announcements, or messages directly to your tenants’ phones.',
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-primary" />,
      title: 'Track Your Expenses',
      description: 'Record and sort all your property-related costs. Get a clear picture of your profits with simple reports.',
    },
    {
      icon: <Percent className="w-8 h-8 text-primary" />,
      title: 'Manage Discounts',
      description: 'Easily give and track tenant discounts or special offers. The system automatically handles all the adjustments for you.',
    },
    {
      icon: <KeyRound className="w-8 h-8 text-primary" />,
      title: 'Control User Access',
      description: 'Invite your caretaker, accountant, or others to help out. You decide exactly what they can see and do in the system.',
    },
    {
      icon: <History className="w-8 h-8 text-primary" />,
      title: 'View Activity History',
      description: 'A complete activity log shows every important action taken in your account, so you always know what’s going on.',
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-primary" />,
      title: 'Safe and Secure',
      description: 'We use top-level security and data encryption to keep your business and tenant information private and protected.',
    },
  ];

  return (
    <div className="bg-background text-foreground font-sans">
      <header className="bg-background border-b sticky top-0 z-50">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-foreground flex items-center">
            <Building2 className="inline-block w-8 h-8 text-primary mr-2" />
            Propel<span className="text-primary">Rent</span>
          </div>
          <div className="hidden md:flex items-center space-x-6">
            <a href="#features" className="text-muted-foreground hover:text-primary">Features</a>
            <a href="#" className="text-muted-foreground hover:text-primary">Pricing</a>
            <a href="#" className="text-muted-foreground hover:text-primary">Tutorials</a>
            <a href="#" className="text-muted-foreground hover:text-primary">User Manual</a>
          </div>
          <div className="flex items-center space-x-2">
            <button className="bg-secondary text-secondary-foreground font-semibold px-5 py-2 rounded-lg hover:bg-secondary/80 transition duration-300">
              Login
            </button>
            <button className="bg-primary text-primary-foreground font-semibold px-5 py-2 rounded-lg hover:bg-primary/90 transition duration-300">
              Get Started Free
            </button>
          </div>
        </nav>
      </header>

      <main>
        <section className="relative bg-background pt-20 pb-28 overflow-hidden">
          <div className="container mx-auto px-6 text-center relative z-10">
            <h1 className="text-4xl md:text-6xl font-extrabold text-foreground leading-tight">
              The Simple Way to Manage Your Rentals
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto">
              One easy-to-use tool to track properties, tenants, and rent payments. Run your rental business without the usual stress.
            </p>
            <div className="mt-10 flex flex-wrap justify-center items-center gap-4">
              <button className="bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-lg hover:bg-primary/90 transition duration-300 text-lg">
                Start Your Free Trial
              </button>
              <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" className="bg-secondary text-secondary-foreground font-semibold px-6 py-3 rounded-lg hover:bg-secondary/80 transition duration-300 text-lg inline-flex items-center gap-2">
                <PlayCircle className="w-5 h-5" /> How It Works
              </a>
              <button className="bg-transparent border border-foreground/20 text-foreground font-semibold px-6 py-3 rounded-lg hover:bg-accent transition duration-300 text-lg">
                Request a Demo
              </button>
            </div>
          </div>
          <div className="absolute top-0 left-0 w-full h-full z-0">
             <canvas ref={canvasRef} className="w-full h-full" style={{ clientWidth: '100%', clientHeight: '100%' }}></canvas>
          </div>
        </section>

        <section id="features" className="py-24 bg-muted">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-foreground">Everything You Need in One Place</h2>
              <p className="mt-4 text-lg text-muted-foreground">All the tools to run your properties well and grow your business.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {features.map((feature) => (
                <div key={feature.title} className="bg-card p-8 rounded-xl border transition-shadow duration-300">
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold text-card-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="container mx-auto px-6 py-20 text-center">
            <h2 className="text-4xl font-bold">Ready to Make Property Management Easy?</h2>
            <p className="mt-4 text-lg text-primary-foreground/90 max-w-2xl mx-auto">Join many other landlords who are managing their properties without the stress. Try it for free today, no commitment required.</p>
            <button className="mt-8 bg-primary-foreground text-primary font-semibold px-10 py-4 rounded-lg hover:bg-primary-foreground/90 transition duration-300 text-xl">
              Start for Free
            </button>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-50">
        <div className="container mx-auto px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-bold text-lg mb-4">PropelRent</h4>
              <p className="text-slate-400">The modern solution for property management.</p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Product</h4>
              <ul>
                <li className="mb-2"><a href="#features" className="text-slate-400 hover:text-slate-50">Features</a></li>
                <li className="mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Pricing</a></li>
                <li className="mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Resources</h4>
              <ul>
                <li className="mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Tutorials</a></li>
                <li className="mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">User Manual</a></li>
                <li className="mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Contact Us</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Legal</h4>
              <ul>
                <li className="mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Privacy Policy</a></li>
                <li className="mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-8 border-t border-slate-700 text-center text-slate-400">
            &copy; {new Date().getFullYear()} Gerison Systems. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}


