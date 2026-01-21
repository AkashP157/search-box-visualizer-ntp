import { LayoutTemplate, SquarePen, Compass, Image, Copy, FlaskConical, Bot } from 'lucide-react';

const Sidebar = () => {
  return (
    <div className="w-16 h-screen bg-gray-800/50 backdrop-blur-md flex flex-col items-center py-4 space-y-8 border-r border-white/10">
      <div className="p-2">
        <Bot className="w-8 h-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-pink-500 to-orange-500" />
        {/* Placeholder for the colorful logo */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 via-pink-500 to-yellow-500 flex items-center justify-center">
            <span className="text-white font-bold text-xs">C</span>
        </div>
      </div>
      
      <div className="flex flex-col space-y-6 w-full items-center text-gray-400">
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <LayoutTemplate className="w-6 h-6" />
        </button>
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <SquarePen className="w-6 h-6" />
        </button>
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <Compass className="w-6 h-6" />
        </button>
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <Image className="w-6 h-6" />
        </button>
         <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <Copy className="w-6 h-6" />
        </button>
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <FlaskConical className="w-6 h-6" />
        </button>
      </div>
      
      <div className="flex-grow"></div>
       <div className="pb-4 text-gray-400">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs">
              A
          </div>
       </div>
    </div>
  );
};

export default Sidebar;
