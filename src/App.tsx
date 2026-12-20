import { AnimatePresence, motion } from 'motion/react';
import { AppStoreProvider, useStore } from './store/AppStore';
import { Nav } from './ui/components/Nav';
import { Scene } from './ui/components/Scene';
import { useRoute } from './ui/router';
import { Home } from './ui/pages/Home';
import { Games } from './ui/pages/Games';
import { Play } from './ui/pages/Play';
import { Hall } from './ui/pages/Hall';
import { Legend } from './ui/pages/Legend';
import { Profile } from './ui/pages/Profile';
import { Controls } from './ui/pages/Controls';

function Shell() {
  const route = useRoute();
  const { reducedMotion } = useStore();
  const key = route.page === 'legend' ? `legend-${route.id}` : route.page;
  return (
    <>
      <Scene variant={route.page === 'play' ? 'forge' : 'castle'} />
      <Nav route={route} />
      <AnimatePresence mode="wait">
        <motion.main
          key={key}
          className="min-h-[calc(100vh-64px)]"
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {route.page === 'home' && <Home />}
          {route.page === 'games' && <Games />}
          {route.page === 'play' && <Play />}
          {route.page === 'hall' && <Hall />}
          {route.page === 'legend' && <Legend id={route.id} />}
          {route.page === 'profile' && <Profile />}
          {route.page === 'controls' && <Controls />}
        </motion.main>
      </AnimatePresence>
      <footer className="border-t border-white/10 bg-[rgb(15_10_31/.9)]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-4 px-4 py-8 text-sm text-moon-dim">
          <p>Fate Forge · a character generator you play. Nothing here can be bought.</p>
          <nav className="flex flex-wrap gap-4" aria-label="Footer">
            <a href="#games" className="hover:text-moon">Games</a>
            <a href="#hall" className="hover:text-moon">Hall of Legends</a>
            <a href="#controls" className="hover:text-moon">Settings</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <Shell />
    </AppStoreProvider>
  );
}
