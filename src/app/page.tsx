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
      icon: <Building2 className="w-8 h-8 text-blue-500" />,
      title: 'See All Your Properties',
      description: 'Keep track of all your properties and units in one simple, organized place, from single homes to apartment buildings.',
    },
    {
      icon: <LayoutGrid className="w-8 h-8 text-blue-500" />,
      title: 'Track Empty & Occupied Units',
      description: 'Instantly see which units are available or filled. This helps you fill empty spots faster and earn more rental income.',
    },
    {
      icon: <Users className="w-8 h-8 text-blue-500" />,
      title: 'Organize Tenant Information',
      description: 'Keep all tenant details, lease papers, and payment history stored securely. Find any information you need in seconds.',
    },
    {
      icon: <CreditCard className="w-8 h-8 text-blue-500" />,
      title: 'Automate Rent Collection',
      description: 'Stop chasing rent. Send automatic reminders and let tenants pay online. Easily see who has paid and who is late.',
    },
    {
      icon: <Wrench className="w-8 h-8 text-blue-500" />,
      title: 'Manage Maintenance Easily',
      description: 'Let tenants report repair needs online. You can track every issue from the moment it\'s reported until the job is done.',
    },
    {
      icon: <MessageSquare className="w-8 h-8 text-blue-500" />,
      title: 'Communicate via SMS',
      description: 'Send automatic payment reminders, announcements, or messages directly to your tenants’ phones.',
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-blue-500" />,
      title: 'Track Your Expenses',
      description: 'Record and sort all your property-related costs. Get a clear picture of your profits with simple reports.',
    },
    {
      icon: <Percent className="w-8 h-8 text-blue-500" />,
      title: 'Manage Discounts',
      description: 'Easily give and track tenant discounts or special offers. The system automatically handles all the adjustments for you.',
    },
    {
      icon: <KeyRound className="w-8 h-8 text-blue-500" />,
      title: 'Control User Access',
      description: 'Invite your caretaker, accountant, or others to help out. You decide exactly what they can see and do in the system.',
    },
    {
      icon: <History className="w-8 h-8 text-blue-500" />,
      title: 'View Activity History',
      description: 'A complete activity log shows every important action taken in your account, so you always know what’s going on.',
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-blue-500" />,
      title: 'Safe and Secure',
      description: 'We use top-level security and data encryption to keep your business and tenant information private and protected.',
    },
  ];

  return (
    <div className="bg-gray-50 text-gray-800 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-gray-900 flex items-center">
            <Building2 className="inline-block w-8 h-8 text-blue-600 mr-2" />
            Propel<span className="text-blue-600">Rent</span>
          </div>
          <div className="hidden md:flex items-center space-x-6">
            <a href="#features" className="text-gray-600 hover:text-blue-600">Features</a>
            <a href="#testimonials" className="text-gray-600 hover:text-blue-600">Testimonials</a>
            <a href="#" className="text-gray-600 hover:text-blue-600">Pricing</a>
          </div>
          <button className="bg-blue-600 text-white font-semibold px-5 py-2 rounded-lg hover:bg-blue-700 transition duration-300">
            Get Started Free
          </button>
        </nav>
      </header>

      <main>
        <section className="relative bg-white pt-20 pb-28 overflow-hidden">
          <div className="container mx-auto px-6 text-center relative z-10">
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight">
              The Simple Way to Manage Your Rentals
            </h1>
            <p className="mt-6 text-lg text-gray-600 max-w-3xl mx-auto">
              One easy-to-use tool to track properties, tenants, and rent payments. Run your rental business without the usual stress.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
              <button className="bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition duration-300 text-lg">
                Start Your Free Trial
              </button>
              <button className="bg-gray-200 text-gray-800 font-semibold px-8 py-3 rounded-lg hover:bg-gray-300 transition duration-300 text-lg">
                Request a Demo
              </button>
            </div>
          </div>
          <div className="absolute top-0 left-0 w-full h-full z-0">
             <canvas ref={canvasRef} className="w-full h-full" style={{ clientWidth: '100%', clientHeight: '100%' }}></canvas>
          </div>
        </section>

        <section id="features" className="py-24 bg-gray-50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900">Everything You Need in One Place</h2>
              <p className="mt-4 text-lg text-gray-600">All the tools to run your properties well and grow your business.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {features.map((feature) => (
                <div key={feature.title} className="bg-white p-8 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="testimonials" className="py-24 bg-white">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-gray-900">What Other Landlords Are Saying</h2>
                    <p className="mt-4 text-lg text-gray-600">Here's how PropelRent has helped people just like you.</p>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="bg-gray-50 p-8 rounded-lg">
                        <p className="text-gray-700 mb-6">"This tool completely changed how I manage my 10 properties. Collecting rent is so easy now, and I can clearly see my finances. It's a must-have!"</p>
                        <div className="flex items-center">
                            <img className="w-12 h-12 rounded-full mr-4 bg-gray-300 object-cover" src="https://placehold.co/100x100/E2E8F0/4A5568?text=JD" alt="Jane Doe"/>
                            <div>
                                <p className="font-bold text-gray-900">Jane Doe</p>
                                <p className="text-sm text-gray-500">Property Owner, Nairobi</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 p-8 rounded-lg">
                        <p className="text-gray-700 mb-6">"The messaging and repair tracking have saved me so much time. My tenants are happier, and I feel more organized than ever."</p>
                        <div className="flex items-center">
                             <img className="w-12 h-12 rounded-full mr-4 bg-gray-300 object-cover" src="https://placehold.co/100x100/E2E8F0/4A5568?text=JK" alt="John Kamau"/>
                            <div>
                                <p className="font-bold text-gray-900">John Kamau</p>
                                <p className="text-sm text-gray-500">Real Estate Manager</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 p-8 rounded-lg">
                        <p className="text-gray-700 mb-6">"Giving my caretaker limited access is a fantastic feature. I can assign tasks without worrying about security, and the history log shows who did what."</p>
                        <div className="flex items-center">
                             <img className="w-12 h-12 rounded-full mr-4 bg-gray-300 object-cover" src="https://placehold.co/100x100/E2E8F0/4A5568?text=AO" alt="Aisha Omar"/>
                            <div>
                                <p className="font-bold text-gray-900">Aisha Omar</p>
                                <p className="text-sm text-gray-500">Investor & Landlord</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section className="bg-blue-600 text-white">
          <div className="container mx-auto px-6 py-20 text-center">
            <h2 className="text-4xl font-bold">Ready to Make Property Management Easy?</h2>
            <p className="mt-4 text-lg text-blue-100 max-w-2xl mx-auto">Join many other landlords who are managing their properties without the stress. Try it for free today, no commitment required.</p>
            <button className="mt-8 bg-white text-blue-600 font-semibold px-10 py-4 rounded-lg hover:bg-gray-100 transition duration-300 text-xl">
              Start for Free
            </button>
          </div>
        </section>
      </main>

      <footer className="bg-gray-800 text-white">
        <div className="container mx-auto px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-bold text-lg mb-4">PropelRent</h4>
              <p className="text-gray-400">The modern solution for property management.</p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Product</h4>
              <ul>
                <li className="mb-2"><a href="#features" className="text-gray-400 hover:text-white">Features</a></li>
                <li className="mb-2"><a href="#" className="text-gray-400 hover:text-white">Pricing</a></li>
                <li className="mb-2"><a href="#" className="text-gray-400 hover:text-white">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Company</h4>
              <ul>
                <li className="mb-2"><a href="#" className="text-gray-400 hover:text-white">About Us</a></li>
                <li className="mb-2"><a href="#" className="text-gray-400 hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Legal</h4>
              <ul>
                <li className="mb-2"><a href="#" className="text-gray-400 hover:text-white">Privacy Policy</a></li>
                <li className="mb-2"><a href="#" className="text-gray-400 hover:text-white">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-8 border-t border-gray-700 text-center text-gray-400">
            &copy; {new Date().getFullYear()} Gerison Systems. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

