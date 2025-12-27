import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useApp } from '../contexts/AppContext';

interface OnboardingScreen {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  primaryColor: string;
  secondaryColor: string;
}

const onboardingScreens: OnboardingScreen[] = [
  {
    id: 1,
    title: "Focus & Achieve",
    subtitle: "Your Daily Tasks Made Simple",
    description: "Manage 3-5 daily tasks with focus timers that help you stay productive and accomplish your goals with ease.",
    imageUrl: "https://images.unsplash.com/photo-1714124346048-ac9c193c0b63?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwcGFuZGElMjBzdHVkeWluZyUyMGJvb2tzfGVufDF8fHx8MTc1NzAzNTQxOHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    primaryColor: "from-primary to-accent",
    secondaryColor: "bg-primary/10"
  },
  {
    id: 2,
    title: "Wellness Journey",
    subtitle: "Track Your Mood & Confidence",
    description: "Log your daily mood and confidence levels to build self-awareness and maintain your mental wellness journey.",
    imageUrl: "https://images.unsplash.com/photo-1730574893698-a118e6b82477?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwa29hbGElMjBtZWRpdGF0aW9uJTIwemVufGVufDF8fHx8MTc1NzAzNTQyNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    primaryColor: "from-secondary to-primary",
    secondaryColor: "bg-secondary/10"
  },
  {
    id: 3,
    title: "Grow Your Garden",
    subtitle: "Celebrate Every Achievement",
    description: "Watch your virtual garden bloom as you complete tasks, earn XP, and build streaks. Turn productivity into a delightful game!",
    imageUrl: "https://images.unsplash.com/photo-1586775811018-6a5e327cf6dd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwc3F1aXJyZWwlMjBnYXJkZW4lMjBmbG93ZXJzfGVufDF8fHx8MTc1NzAzNTQzMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    primaryColor: "from-accent to-secondary",
    secondaryColor: "bg-accent/10"
  }
];

interface OnboardingViewProps {
  onComplete: () => void;
}

function OnboardingView({ onComplete }: OnboardingViewProps) {
  const [currentScreen, setCurrentScreen] = useState(0);
  const { dispatch } = useApp();

  const handleNext = () => {
    console.log('Next button clicked, current screen:', currentScreen);
    if (currentScreen < onboardingScreens.length - 1) {
      const nextScreen = currentScreen + 1;
      console.log('Moving to screen:', nextScreen);
      setCurrentScreen(nextScreen);
    } else {
      console.log('Completing onboarding');
      handleComplete();
    }
  };

  const handleSkip = () => {
    console.log('Skip button clicked');
    handleComplete();
  };

  const handleComplete = () => {
    // Mark onboarding as completed in app state
    dispatch({ type: 'COMPLETE_ONBOARDING' });
    onComplete();
  };

  const currentScreenData = onboardingScreens[currentScreen];
  const isLastScreen = currentScreen === onboardingScreens.length - 1;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 onboarding-container">
      {/* Desktop: Floating Card | Mobile: Full Screen */}
      <div className="relative w-full max-w-md mx-auto md:max-w-lg lg:max-w-xl bg-background md:bg-card/95 md:backdrop-blur-md md:border md:border-border/20 md:shadow-2xl md:rounded-3xl overflow-hidden">

        {/* Main content */}
        <div className="flex flex-col h-screen md:h-auto md:max-h-[80vh]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentScreen}
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -300 }}
              transition={{ 
                type: "spring", 
                stiffness: 300, 
                damping: 30,
                duration: 0.4 
              }}
              className="flex-1 flex flex-col items-center justify-center px-6 pt-8 pb-4"
            >
              {/* Background gradient */}
              <div 
                className={`absolute inset-0 opacity-5 bg-gradient-to-br ${currentScreenData.primaryColor} md:rounded-3xl pointer-events-none`}
              />

              {/* Image */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="relative mb-6 pointer-events-none"
              >
                <div className="w-52 h-52 md:w-64 md:h-64 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 backdrop-blur-sm">
                  <ImageWithFallback
                    src={currentScreenData.imageUrl}
                    alt={`${currentScreenData.title} illustration`}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Floating elements */}
                <motion.div
                  animate={{ 
                    y: [0, -10, 0],
                    rotate: [0, 5, 0]
                  }}
                  transition={{ 
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute -top-4 -right-4 w-6 h-6 bg-primary rounded-full shadow-lg opacity-80 pointer-events-none"
                />
                <motion.div
                  animate={{ 
                    y: [0, 10, 0],
                    rotate: [0, -3, 0]
                  }}
                  transition={{ 
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 1
                  }}
                  className="absolute -bottom-2 -left-2 w-5 h-5 bg-secondary rounded-full shadow-lg opacity-70 pointer-events-none"
                />
              </motion.div>

              {/* Content */}
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="text-center max-w-sm mx-auto pointer-events-none"
              >
                <h1 className="text-xl md:text-2xl font-medium text-foreground mb-2">
                  {currentScreenData.title}
                </h1>
                <h2 className="text-base md:text-lg text-primary font-medium mb-3">
                  {currentScreenData.subtitle}
                </h2>

                <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                  {currentScreenData.description}
                </p>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom navigation - custom buttons */}
          <div className="flex-shrink-0 px-6 md:pb-6 space-y-4 -mt-24 md:mt-0 pt-[0px] pr-[24px] pb-[70px] pl-[24px]">
            {/* Primary Next/Get Started button - Mint Green */}
            <button
              onClick={handleNext}
              className="
                w-full h-12 
                bg-primary text-primary-foreground
                rounded-2xl
                flex items-center justify-center gap-2
                transition-all duration-200 ease-in-out
                hover:bg-primary/90 
                active:scale-[0.98]
                cursor-pointer
                user-select-none
                relative z-10
                min-h-[44px]
                shadow-lg
              "
              style={{
                WebkitTapHighlightColor: 'transparent'
              }}
            >
              <span className="font-medium">{isLastScreen ? 'Get Started' : 'Next'}</span>
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Skip button - Black text only, no background */}
            {!isLastScreen && (
              <button
                onClick={handleSkip}
                className="
                  w-full h-10
                  bg-transparent text-foreground
                  rounded-xl
                  flex items-center justify-center
                  transition-all duration-200 ease-in-out
                  hover:text-foreground/80
                  active:scale-[0.98]
                  cursor-pointer
                  user-select-none
                  relative z-10
                  min-h-[44px]
                "
                style={{
                  WebkitTapHighlightColor: 'transparent'
                }}
              >
                <span className="text-sm">Skip</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile safe area */}
        <div className="md:hidden h-safe-area-inset-bottom" />
      </div>
    </div>
  );
}

export default OnboardingView;