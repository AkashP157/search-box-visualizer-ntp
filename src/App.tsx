import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import { SearchBox } from './components/SearchBox';
import { SettingsModal } from './components/SettingsModal';
import { Search, Briefcase, Mail, Facebook, Youtube, MessageCircle, Plus, SlidersHorizontal } from 'lucide-react';

function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-900 text-white overflow-hidden font-sans">
      <Sidebar />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <main className="flex-1 flex flex-col relative">
        {/* Background Gradients/Images */}
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#1e3a5f] to-[#3a5a7f] pointer-events-none" />
        {/* Floral accent placeholder - CSS radial gradients can mimic smooth spots */}
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-orange-100/10 to-transparent opacity-30 pointer-events-none" />
        
        {/* Header */}
        <header className="relative z-10 flex justify-end p-4 items-center">
            <button 
                onClick={() => setIsSettingsOpen(true)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
                <SlidersHorizontal className="w-5 h-5 text-gray-300" />
            </button>
        </header>

        {/* Main Content */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 space-y-12 max-w-6xl mx-auto w-full">
            
            {/* Title */}
            <h1 className="text-3xl font-semibold text-center mb-4">
                Hi Akash, what should we dive into today?
            </h1>

            {/* Search Bar */}
            <SearchBox />

            {/* Quick Links / Icon Grid */}
            <div className="flex justify-center space-x-6 md:space-x-8">
                {/* Search */}
                <QuickLinkIcon icon={<Search className="w-6 h-6 text-blue-600" />} label="Search" />
                {/* Office */}
                <QuickLinkIcon icon={<Briefcase className="w-6 h-6 text-orange-600" />} label="Office" />
                {/* Outlook */}
                <QuickLinkIcon icon={<Mail className="w-6 h-6 text-blue-500" />} label="Outlook" />
                {/* Facebook */}
                 <QuickLinkIcon icon={<Facebook className="w-6 h-6 text-blue-700" />} label="Facebook" />
                {/* WhatsApp */}
                 <QuickLinkIcon icon={<MessageCircle className="w-6 h-6 text-green-500" />} label="WhatsApp" />
                {/* YouTube */}
                 <QuickLinkIcon icon={<Youtube className="w-6 h-6 text-red-600" />} label="YouTube" />
                {/* Add */}
                <div className="flex flex-col items-center space-y-2 group cursor-pointer">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Plus className="w-6 h-6 text-gray-600" />
                    </div>
                    <span className="text-xs font-medium text-white/90">Add</span>
                </div>
            </div>

            <div className="w-full text-left">
                <h2 className="text-xl font-medium mb-4">See what Copilot Mode can do</h2>
                
                {/* Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FeatureCard 
                        image="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=500"
                        title="Personalize fitness meal"
                        description="Help me reach my fitness goal by providing a personalized meal plan."
                    />
                    <FeatureCard 
                         image="https://images.unsplash.com/photo-1767589908215-f583b894c9d2?q=80&w=2340&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                        title="Write a LinkedIn caption"
                        description="Propose an inspiring but humble LinkedIn caption about a recent promotion."
                    />
                    <FeatureCard 
                        image="https://images.unsplash.com/photo-1728718248311-2fdb76913d94?q=80&w=1742&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                        title="Help me train for a 5k"
                        description="Create a beginner training plan for a 5k run."
                    />
                </div>
            </div>

        </div>
      </main>
    </div>
  )
}

const QuickLinkIcon = ({ icon, label }: { icon: React.ReactNode, label: string }) => (
    <div className="flex flex-col items-center space-y-2 group cursor-pointer">
        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            {icon}
        </div>
        <span className="text-xs font-medium text-white/90">{label}</span>
    </div>
);

const FeatureCard = ({ image, title, description }: { image: string, title: string, description: string }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-4 flex flex-col space-y-3 hover:bg-white/90 transition-colors cursor-pointer shadow-xl h-full">
        <div className="rounded-2xl overflow-hidden h-32 w-full">
            <img src={image} alt={title} className="w-full h-full object-cover" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <p className="text-sm text-gray-600 flex-1">{description}</p>
        <button className="flex items-center space-x-2 px-4 py-2 bg-gray-200/50 hover:bg-gray-200 rounded-full text-sm text-gray-700 w-fit mt-auto border border-gray-300/50">
             <span className="w-4 h-4 rounded-full border border-gray-500 flex items-center justify-center text-[10px]">💬</span>
             <span>Explore</span>
        </button>
    </div>
)


export default App
