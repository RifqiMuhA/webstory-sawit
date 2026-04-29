import HeroSection from './components/HeroSection';
import HookSection from './components/HookSection';
import IndustryScaleSection from './components/IndustryScaleSection';
import EconomicImpactSection from './components/EconomicImpactSection';
import HumanStoriesSection from './components/HumanStoriesSection';
import TheCostSection from './components/TheCostSection';
import RegulationSection from './components/RegulationSection';
import ClosingSection from './components/ClosingSection';
import { ImagesScrollingAnimation } from './components/Regulation1.tsx';

import palm from './assets/green.jpg';
import palmoil from './assets/palmoil.mp4';

function App() {
  return (
    <div className="bg-black text-white font-sans selection:bg-green-500 selection:text-black">
      <HeroSection />
      <HookSection />
      <IndustryScaleSection />
      <EconomicImpactSection />
      <HumanStoriesSection />
      <TheCostSection />
      <ImagesScrollingAnimation />
      <RegulationSection />
      <ClosingSection />
    </div>
  );
}

export default App;