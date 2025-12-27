import React from 'react';
import { Star, Zap, Trophy, Gift, Crown, TrendingUp, Target, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { useApp } from '../contexts/AppContext';
import { getLevelInfo, getLevelInfoByXP, getProgressToNextLevel, getLevelRewards, LEVEL_SYSTEM } from '../utils/levelSystem';

interface LevelDetailsProps {
  compact?: boolean;
  showAllLevels?: boolean;
}

export function LevelDetails({ compact = false, showAllLevels = false }: LevelDetailsProps) {
  const { state } = useApp();
  
  if (!state.user) return null;

  const currentLevelInfo = getLevelInfoByXP(state.user.xp);
  const progress = getProgressToNextLevel(state.user.xp);
  const rewards = getLevelRewards(currentLevelInfo.level);

  if (compact) {
    return (
      <Card className={`bg-gradient-to-r ${currentLevelInfo.color} border-2 border-white/20 dark:border-white/30 shadow-lg dark:shadow-2xl`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/30 dark:bg-white/20 rounded-full flex items-center justify-center text-2xl backdrop-blur-sm shadow-md">
                {currentLevelInfo.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white dark:text-white drop-shadow-sm">{currentLevelInfo.title}</h3>
                  {currentLevelInfo.badge && (
                    <Badge variant="secondary" className="text-xs bg-white/30 dark:bg-white/20 text-white border-white/50 backdrop-blur-sm">
                      {currentLevelInfo.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-white/90 dark:text-white/85 drop-shadow-sm">{currentLevelInfo.subtitle}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Progress value={progress.percentage} className="flex-1 h-2 bg-white/30 dark:bg-white/20" />
                  <span className="text-xs font-medium text-white/95 dark:text-white/90 drop-shadow-sm">
                    {progress.isMaxLevel ? 'MAX' : `${progress.needed} XP to go`}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-white dark:text-white drop-shadow-sm">Level {currentLevelInfo.level}</div>
              <div className="text-sm text-white/90 dark:text-white/85 drop-shadow-sm">{state.user.xp} XP</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (showAllLevels) {
    return (
      <div className="space-y-6">
        {/* Enhanced Current Level Header */}
        <Card className={`bg-gradient-to-br ${currentLevelInfo.color} border-2 border-white/20 dark:border-white/30 shadow-xl dark:shadow-2xl`}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-white/30 dark:bg-white/20 rounded-2xl flex items-center justify-center text-3xl backdrop-blur-sm shadow-lg">
                  {currentLevelInfo.icon}
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold text-white dark:text-white drop-shadow-md">{currentLevelInfo.title}</h2>
                    {currentLevelInfo.badge && (
                      <Badge variant="secondary" className="bg-white/30 dark:bg-white/20 backdrop-blur-sm text-white border-white/50">
                        {currentLevelInfo.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="text-lg text-white/95 dark:text-white/90 mb-3 drop-shadow-sm">{currentLevelInfo.subtitle}</p>
                  <p className="text-sm text-white/90 dark:text-white/85 max-w-md drop-shadow-sm">{currentLevelInfo.description}</p>
                  
                  {!progress.isMaxLevel && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-white/95 dark:text-white/90 drop-shadow-sm">Progress to Level {currentLevelInfo.level + 1}</span>
                        <span className="text-sm font-bold text-white dark:text-white drop-shadow-sm">{Math.round(progress.percentage)}%</span>
                      </div>
                      <Progress value={progress.percentage} className="h-3 mb-2 bg-white/30 dark:bg-white/20" />
                      <p className="text-xs text-white/90 dark:text-white/80 drop-shadow-sm">
                        {progress.current} / {progress.current + progress.needed} XP ({progress.needed} more needed)
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold mb-1 text-white dark:text-white drop-shadow-md">Level {currentLevelInfo.level}</div>
                <div className="text-lg text-white/95 dark:text-white/90 drop-shadow-sm">{state.user.xp.toLocaleString()} XP</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Benefits */}
        <Card className="premium-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              Your Current Benefits
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Level Benefits */}
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <Star className="w-4 h-4 text-secondary" />
                  Level Perks
                </h4>
                <ul className="space-y-1">
                  {currentLevelInfo.benefits.map((benefit, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-accent">•</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Active Bonuses */}
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  Active Bonuses
                </h4>
                <div className="space-y-2">
                  {rewards.xpBonus > 0 && (
                    <div className="flex items-center justify-between p-2 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                      <span className="text-sm">XP Bonus</span>
                      <Badge variant="secondary">+{rewards.xpBonus}%</Badge>
                    </div>
                  )}
                  {rewards.achievementBonus > 0 && (
                    <div className="flex items-center justify-between p-2 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                      <span className="text-sm">Achievement Bonus</span>
                      <Badge variant="secondary">+{rewards.achievementBonus}%</Badge>
                    </div>
                  )}
                  {rewards.rarePlantChance > 0 && (
                    <div className="flex items-center justify-between p-2 bg-green-50 dark:bg-green-950/20 rounded-lg">
                      <span className="text-sm">Rare Plant Chance</span>
                      <Badge variant="secondary">+{rewards.rarePlantChance}%</Badge>
                    </div>
                  )}
                  {rewards.legendaryPlantChance > 0 && (
                    <div className="flex items-center justify-between p-2 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                      <span className="text-sm">Legendary Plant Chance</span>
                      <Badge variant="secondary">+{rewards.legendaryPlantChance}%</Badge>
                    </div>
                  )}
                  {rewards.xpBonus === 0 && rewards.achievementBonus === 0 && rewards.rarePlantChance === 0 && rewards.legendaryPlantChance === 0 && (
                    <p className="text-sm text-muted-foreground italic">Keep leveling up to unlock bonuses!</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* All Levels Overview */}
        <Card className="premium-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Level Progression Path
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {LEVEL_SYSTEM.map((levelInfo, index) => {
                const isCurrentLevel = levelInfo.level === currentLevelInfo.level;
                const isUnlocked = state.user!.xp >= levelInfo.minXP;
                const isCompleted = isUnlocked && levelInfo.level < currentLevelInfo.level;
                
                return (
                  <div key={levelInfo.level} className="relative">
                    {/* Connection Line */}
                    {index < LEVEL_SYSTEM.length - 1 && (
                      <div className={`absolute left-8 top-16 w-0.5 h-16 ${
                        isCompleted ? 'bg-accent' : 'bg-border'
                      }`} />
                    )}
                    
                    <div className={`flex items-start gap-4 p-4 rounded-lg border transition-all ${
                      isCurrentLevel 
                        ? `bg-gradient-to-r ${levelInfo.color} border-white/20 dark:border-white/30 shadow-lg dark:shadow-xl` 
                        : isUnlocked
                        ? 'bg-accent/5 dark:bg-accent/10 border-accent/20 dark:border-accent/30'
                        : 'bg-muted/20 dark:bg-muted/10 border-border opacity-60'
                    }`}>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                        isCurrentLevel 
                          ? 'bg-white/30 dark:bg-white/20 backdrop-blur-sm shadow-md'
                          : isUnlocked
                          ? 'bg-accent/20 dark:bg-accent/30'
                          : 'bg-muted dark:bg-muted/50'
                      }`}>
                        {isCompleted ? (
                          <Crown className="w-6 h-6 text-yellow-600" />
                        ) : (
                          levelInfo.icon
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className={`font-semibold ${
                            isCurrentLevel ? 'text-white dark:text-white drop-shadow-sm' : 'text-foreground'
                          }`}>
                            Level {levelInfo.level}: {levelInfo.title}
                          </h4>
                          {isCurrentLevel && <Badge variant="default" className="bg-white/30 dark:bg-white/20 text-white border-white/50 backdrop-blur-sm">Current</Badge>}
                          {isCompleted && <Badge variant="secondary">Completed</Badge>}
                          {levelInfo.badge && (
                            <Badge variant="outline" className={`text-xs ${
                              isCurrentLevel 
                                ? 'bg-white/20 dark:bg-white/15 text-white border-white/50 backdrop-blur-sm' 
                                : ''
                            }`}>
                              {levelInfo.badge}
                            </Badge>
                          )}
                        </div>
                        <p className={`text-sm mb-2 ${
                          isCurrentLevel 
                            ? 'text-white/95 dark:text-white/90 drop-shadow-sm' 
                            : 'text-muted-foreground'
                        }`}>{levelInfo.subtitle}</p>
                        <p className={`text-xs mb-3 ${
                          isCurrentLevel 
                            ? 'text-white/90 dark:text-white/80 drop-shadow-sm' 
                            : 'text-muted-foreground'
                        }`}>{levelInfo.description}</p>
                        
                        <div className={`flex items-center gap-4 text-xs ${
                          isCurrentLevel 
                            ? 'text-white/85 dark:text-white/75 drop-shadow-sm' 
                            : 'text-muted-foreground'
                        }`}>
                          <span>
                            {levelInfo.minXP.toLocaleString()} - {
                              levelInfo.maxXP === Infinity 
                                ? '∞' 
                                : levelInfo.maxXP.toLocaleString()
                            } XP
                          </span>
                          {!isUnlocked && levelInfo.minXP > state.user!.xp && (
                            <Badge variant="outline" className={`text-xs ${
                              isCurrentLevel 
                                ? 'bg-white/20 dark:bg-white/15 text-white border-white/50 backdrop-blur-sm' 
                                : ''
                            }`}>
                              {(levelInfo.minXP - state.user!.xp).toLocaleString()} XP needed
                            </Badge>
                          )}
                        </div>
                        
                        {/* Benefits preview */}
                        <div className="mt-2">
                          <details className="group">
                            <summary className={`text-xs cursor-pointer flex items-center gap-1 transition-colors ${
                              isCurrentLevel 
                                ? 'text-white/90 dark:text-white/85 hover:text-white drop-shadow-sm' 
                                : 'text-primary hover:text-primary/80'
                            }`}>
                              <Sparkles className="w-3 h-3" />
                              View Benefits
                            </summary>
                            <div className={`mt-2 pl-4 border-l-2 ${
                              isCurrentLevel 
                                ? 'border-white/40 dark:border-white/30' 
                                : 'border-primary/20'
                            }`}>
                              <ul className="space-y-1">
                                {levelInfo.benefits.map((benefit, idx) => (
                                  <li key={idx} className={`text-xs flex items-start gap-1 ${
                                    isCurrentLevel 
                                      ? 'text-white/85 dark:text-white/75' 
                                      : 'text-muted-foreground'
                                  }`}>
                                    <span className={
                                      isCurrentLevel 
                                        ? 'text-white/90 dark:text-white/85' 
                                        : 'text-primary'
                                    }>•</span>
                                    {benefit}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </details>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Enhanced Default detailed view
  return (
    <div className="space-y-6">
      {/* Enhanced Current Level Card */}
      <Card className={`bg-gradient-to-br ${currentLevelInfo.color} border-2 border-white/20 dark:border-white/30 shadow-xl dark:shadow-2xl`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-white/30 dark:bg-white/20 rounded-2xl flex items-center justify-center text-3xl backdrop-blur-sm shadow-lg">
                {currentLevelInfo.icon}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-white dark:text-white drop-shadow-md">{currentLevelInfo.title}</h2>
                  {currentLevelInfo.badge && (
                    <Badge variant="secondary" className="bg-white/30 dark:bg-white/20 backdrop-blur-sm text-white border-white/50">
                      {currentLevelInfo.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-lg text-white/95 dark:text-white/90 mb-3 drop-shadow-sm">{currentLevelInfo.subtitle}</p>
                <p className="text-sm text-white/90 dark:text-white/85 max-w-md drop-shadow-sm">{currentLevelInfo.description}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold mb-1 text-white dark:text-white drop-shadow-md">Level {currentLevelInfo.level}</div>
              <div className="text-lg text-white/95 dark:text-white/90 drop-shadow-sm">{state.user.xp.toLocaleString()} XP</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Card */}
      {!progress.isMaxLevel && (
        <Card className="premium-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Next Level Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Progress to Level {currentLevelInfo.level + 1}</span>
                  <span className="font-bold text-primary">{Math.round(progress.percentage)}%</span>
                </div>
                <Progress value={progress.percentage} className="h-3 mb-2" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{progress.current.toLocaleString()} XP</span>
                  <span>{(progress.current + progress.needed).toLocaleString()} XP</span>
                </div>
              </div>
              <Separator />
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-primary">{progress.needed.toLocaleString()} XP</span> more needed to reach the next level!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Next Level Preview */}
      {!progress.isMaxLevel && (
        <Card className="premium-card border-dashed border-2 border-primary/30 dark:border-primary/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-muted-foreground">
              <Gift className="w-5 h-5" />
              Coming Next: Level {currentLevelInfo.level + 1}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const nextLevel = getLevelInfo(currentLevelInfo.level + 1);
              return (
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center text-xl opacity-60">
                    {nextLevel.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">{nextLevel.title}</h4>
                    <p className="text-sm text-muted-foreground mb-3">{nextLevel.subtitle}</p>
                    <p className="text-xs text-muted-foreground mb-3">{nextLevel.description}</p>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2">New Benefits:</p>
                      <ul className="space-y-1">
                        {nextLevel.benefits.slice(0, 3).map((benefit, index) => (
                          <li key={index} className="text-xs text-muted-foreground flex items-start gap-2">
                            <Sparkles className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />
                            {benefit}
                          </li>
                        ))}
                        {nextLevel.benefits.length > 3 && (
                          <li className="text-xs text-muted-foreground italic">
                            ...and {nextLevel.benefits.length - 3} more benefits!
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  );
}