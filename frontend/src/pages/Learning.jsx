import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Languages,
  Music,
  Code,
  BookOpen,
  Play,
  ExternalLink,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ResponsiveRadar } from '@nivo/radar';
import { getLearningItems } from '@/lib/api';

// Progress Radar for Skills
const SkillsRadar = ({ skills }) => {
  const data = skills.map(s => ({
    skill: s.name.substring(0, 10),
    progress: s.progress,
    target: 100,
  }));

  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
        Select a category to see progress
      </div>
    );
  }

  return (
    <ResponsiveRadar
      data={data}
      keys={['progress', 'target']}
      indexBy="skill"
      maxValue={100}
      margin={{ top: 30, right: 50, bottom: 30, left: 50 }}
      curve="linearClosed"
      borderWidth={2}
      borderColor={{ from: 'color' }}
      gridLevels={5}
      gridShape="circular"
      colors={['#00fff9', 'rgba(255, 0, 255, 0.3)']}
      fillOpacity={0.2}
      blendMode="screen"
      theme={{
        axis: { ticks: { text: { fill: '#71717A', fontSize: 10 } } },
        grid: { line: { stroke: 'rgba(0, 255, 249, 0.1)' } },
        tooltip: { container: { background: '#0A0A0A', border: '1px solid rgba(0, 255, 249, 0.2)' } }
      }}
    />
  );
};

// Learning Card Component
const LearningCard = ({ item, category }) => {
  const getIcon = () => {
    switch (category) {
      case 'languages': return Languages;
      case 'music': return Music;
      case 'coding': return Code;
      default: return BookOpen;
    }
  };
  
  const Icon = getIcon();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 hover:border-cyan-500/30 transition-all cursor-pointer"
    >
      <div className="flex items-start gap-4">
        <div className="p-3 bg-cyan-500/10 border border-cyan-500/20">
          <Icon size={20} className="text-cyan-400" />
        </div>
        <div className="flex-1">
          <h3 className="font-heading text-sm uppercase text-foreground mb-1">{item.name}</h3>
          <p className="text-xs text-zinc-500 mb-3">{item.description}</p>
          
          {/* Progress */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-zinc-600">PROGRESS</span>
              <span className="font-mono text-xs text-cyan-400">{item.progress}%</span>
            </div>
            <div className="h-1.5 bg-zinc-900 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${item.progress}%` }}
                className="h-full bg-gradient-to-r from-cyan-500 to-pink-500"
              />
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-[10px] text-zinc-600">
            <span>{item.lessons} lessons</span>
            <span>{item.hours}h total</span>
            <span>{item.streak} day streak</span>
          </div>
        </div>
        <ChevronRight size={16} className="text-zinc-600" />
      </div>
    </motion.div>
  );
};

// Gemini iframe for subjects
const GeminiSubject = ({ subject }) => {
  return (
    <div className="glass-card p-4 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400">
          {subject} - AI TUTOR
        </h3>
        <Button
          size="sm"
          variant="ghost"
          className="text-zinc-400 hover:text-cyan-400 h-6"
        >
          <ExternalLink size={12} className="mr-1" />
          FULL SCREEN
        </Button>
      </div>
      <div className="relative h-[500px] border border-cyan-500/20 bg-zinc-900/50">
        <iframe
          src="https://gemini.google.com/app"
          className="w-full h-full"
          title={`Gemini AI for ${subject}`}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/80">
          <div className="text-center">
            <BookOpen size={48} className="mx-auto mb-4 text-cyan-500/30" />
            <p className="font-mono text-sm text-zinc-500">GEMINI AI TUTOR</p>
            <p className="text-xs text-zinc-600 mt-2">
              Click to activate AI-powered learning for {subject}
            </p>
            <Button className="mt-4 liquid-btn text-cyan-400">
              <Play size={14} className="mr-2" />
              START SESSION
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Learning = () => {
  const [activeCategory, setActiveCategory] = useState('languages');
  const [selectedSubject, setSelectedSubject] = useState(null);

  // Mock data for learning items
  const learningData = {
    languages: [
      { id: 1, name: 'Spanish', description: 'Conversational fluency goal', progress: 45, lessons: 120, hours: 48, streak: 15 },
      { id: 2, name: 'Japanese', description: 'JLPT N3 preparation', progress: 28, lessons: 200, hours: 72, streak: 8 },
      { id: 3, name: 'French', description: 'Business French', progress: 62, lessons: 80, hours: 32, streak: 22 },
    ],
    music: [
      { id: 1, name: 'Piano', description: 'Classical repertoire', progress: 35, lessons: 60, hours: 45, streak: 12 },
      { id: 2, name: 'Guitar', description: 'Jazz improvisation', progress: 52, lessons: 48, hours: 36, streak: 18 },
      { id: 3, name: 'Music Theory', description: 'Harmony and composition', progress: 70, lessons: 40, hours: 20, streak: 25 },
    ],
    coding: [
      { id: 1, name: 'Python', description: 'Advanced data structures', progress: 78, lessons: 150, hours: 80, streak: 30 },
      { id: 2, name: 'C++', description: 'Systems programming', progress: 42, lessons: 120, hours: 60, streak: 10 },
      { id: 3, name: 'Rust', description: 'Memory-safe systems', progress: 25, lessons: 80, hours: 35, streak: 5 },
      { id: 4, name: 'TypeScript', description: 'Full-stack development', progress: 65, lessons: 100, hours: 50, streak: 20 },
    ],
    subjects: [
      { id: 1, name: 'Machine Learning', description: 'Deep learning fundamentals', progress: 55, lessons: 90, hours: 45, streak: 14 },
      { id: 2, name: 'Quantum Computing', description: 'Quantum algorithms', progress: 20, lessons: 60, hours: 30, streak: 3 },
      { id: 3, name: 'Economics', description: 'Macroeconomics principles', progress: 40, lessons: 50, hours: 25, streak: 8 },
      { id: 4, name: 'Philosophy', description: 'Logic and epistemology', progress: 68, lessons: 40, hours: 20, streak: 12 },
    ],
  };

  const currentData = learningData[activeCategory] || [];
  const totalProgress = currentData.length > 0 
    ? Math.round(currentData.reduce((sum, item) => sum + item.progress, 0) / currentData.length)
    : 0;
  const totalHours = currentData.reduce((sum, item) => sum + item.hours, 0);
  const maxStreak = Math.max(...currentData.map(item => item.streak), 0);

  return (
    <div className="space-y-6" data-testid="learning-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-black tracking-tight uppercase neon-text-pink">
            LEARNING
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-mono">
            Languages • Music • Programming • Subjects
          </p>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
        <TabsList className="w-full max-w-2xl bg-zinc-900/50 p-1">
          <TabsTrigger 
            value="languages" 
            className="flex-1 text-xs data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400"
          >
            <Languages size={14} className="mr-2" />
            LANGUAGES
          </TabsTrigger>
          <TabsTrigger 
            value="music" 
            className="flex-1 text-xs data-[state=active]:bg-pink-500/20 data-[state=active]:text-pink-400"
          >
            <Music size={14} className="mr-2" />
            MUSIC
          </TabsTrigger>
          <TabsTrigger 
            value="coding" 
            className="flex-1 text-xs data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400"
          >
            <Code size={14} className="mr-2" />
            CODING
          </TabsTrigger>
          <TabsTrigger 
            value="subjects" 
            className="flex-1 text-xs data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400"
          >
            <BookOpen size={14} className="mr-2" />
            SUBJECTS
          </TabsTrigger>
        </TabsList>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mt-6">
          <div className="glass-card p-4">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">ITEMS</span>
            <span className="font-mono text-2xl font-bold text-foreground">{currentData.length}</span>
          </div>
          <div className="glass-card p-4">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">AVG PROGRESS</span>
            <span className="font-mono text-2xl font-bold text-cyan-400">{totalProgress}%</span>
          </div>
          <div className="glass-card p-4">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">TOTAL HOURS</span>
            <span className="font-mono text-2xl font-bold text-pink-400">{totalHours}h</span>
          </div>
          <div className="glass-card p-4">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 block mb-1">BEST STREAK</span>
            <span className="font-mono text-2xl font-bold text-amber-400">{maxStreak}d</span>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-3 gap-6 mt-6">
          {/* Items List */}
          <div className="col-span-2 space-y-4">
            <TabsContent value="languages" className="mt-0 space-y-4">
              {learningData.languages.map(item => (
                <LearningCard key={item.id} item={item} category="languages" />
              ))}
            </TabsContent>
            <TabsContent value="music" className="mt-0 space-y-4">
              {learningData.music.map(item => (
                <LearningCard key={item.id} item={item} category="music" />
              ))}
            </TabsContent>
            <TabsContent value="coding" className="mt-0 space-y-4">
              {learningData.coding.map(item => (
                <LearningCard key={item.id} item={item} category="coding" />
              ))}
            </TabsContent>
            <TabsContent value="subjects" className="mt-0 space-y-4">
              {learningData.subjects.map(item => (
                <div key={item.id} onClick={() => setSelectedSubject(item.name)}>
                  <LearningCard item={item} category="subjects" />
                </div>
              ))}
            </TabsContent>
          </div>

          {/* Radar / Gemini Panel */}
          <div className="col-span-1">
            {activeCategory === 'subjects' && selectedSubject ? (
              <GeminiSubject subject={selectedSubject} />
            ) : (
              <div className="glass-card p-4 h-[400px]">
                <h3 className="font-heading text-xs uppercase tracking-widest text-cyan-400 mb-4">
                  PROGRESS RADAR
                </h3>
                <div className="h-[320px]">
                  <SkillsRadar skills={currentData} />
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="glass-card p-4 mt-4">
              <h3 className="font-heading text-xs uppercase tracking-widest text-zinc-400 mb-4">
                QUICK ACTIONS
              </h3>
              <div className="space-y-2">
                <Button className="w-full justify-start bg-zinc-900/50 hover:bg-cyan-500/10 border border-zinc-800 hover:border-cyan-500/30 text-zinc-300">
                  <Play size={14} className="mr-2 text-cyan-400" />
                  Continue Learning
                </Button>
                <Button className="w-full justify-start bg-zinc-900/50 hover:bg-pink-500/10 border border-zinc-800 hover:border-pink-500/30 text-zinc-300">
                  <GraduationCap size={14} className="mr-2 text-pink-400" />
                  Take Assessment
                </Button>
                <Button className="w-full justify-start bg-zinc-900/50 hover:bg-amber-500/10 border border-zinc-800 hover:border-amber-500/30 text-zinc-300">
                  <BookOpen size={14} className="mr-2 text-amber-400" />
                  Browse Resources
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Tabs>
    </div>
  );
};

export default Learning;
