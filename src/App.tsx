import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Home from './components/Home';
import About from './components/About';
import Projects from './components/Projects';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background relative overflow-hidden">
        {/* Global grain/noise texture overlay */}
        <div
          className="fixed inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none z-50"
          style={{
            backgroundImage: 'url("https://grainy-gradients.vercel.app/noise.svg")',
          }}
        />

        {/* Animated gradient blobs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute w-96 h-96 bg-primary opacity-20 rounded-full blur-[120px]"
            animate={{
              y: [0, -100, 0],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ top: '10%', left: '10%' }}
          />
          <motion.div
            className="absolute w-96 h-96 bg-secondary opacity-10 rounded-full blur-[120px]"
            animate={{
              y: [0, 100, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ top: '50%', right: '10%' }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/projects" element={<Projects />} />
            </Routes>
          </main>
          <Footer />
        </div>

        {/* AI Chatbot */}
        <Chatbot />
      </div>
    </Router>
  );
}

export default App;
