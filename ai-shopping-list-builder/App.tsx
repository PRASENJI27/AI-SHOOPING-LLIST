import React from 'react';
import Header from './components/Header';
import ShoppingListForm from './components/ShoppingListForm';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-200 font-sans antialiased relative overflow-hidden">
      {/* Subtle grid background */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(#1a202c_1px,transparent_1px)] [background-size:16px_16px]"></div>
      
      {/* Background glow effect */}
      <div 
        className="absolute bottom-[-25vh] left-1/2 -translate-x-1/2 w-[150vw] h-[50vh] 
                   bg-blue-500/20 rounded-[100%] blur-3xl filter"
      ></div>
      <div 
        className="absolute bottom-[-10vh] left-1/2 -translate-x-1/2 w-[120vw] h-[20vh] 
                   bg-white/5 rounded-[100%]"
      ></div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
        <main className="flex flex-col items-center justify-center w-full flex-1 px-4 text-center">
            <ShoppingListForm />
        </main>
        <footer className="w-full py-8 text-center text-gray-500 text-sm">
           <p>Built with React, Tailwind CSS, and Gemini AI</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
