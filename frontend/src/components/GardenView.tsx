import React, { useState } from 'react';
import { Flower, Crown, Star, Gift } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { useApp } from '../contexts/AppContext';
import { Plant } from '../types';
import { SprigCheer } from './Sprig';

function GardenView() {
  const { state } = useApp();
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);

  const getRarityColor = (rarity: Plant['rarity']) => {
    switch (rarity) {
      case 'common': return 'bg-accent text-accent-foreground';
      case 'uncommon': return 'bg-blue-100 text-blue-800';
      case 'rare': return 'bg-purple-100 text-purple-800';
      case 'legendary': return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getRarityIcon = (rarity: Plant['rarity']) => {
    switch (rarity) {
      case 'common': return <Flower className="w-4 h-4" />;
      case 'uncommon': return <Star className="w-4 h-4" />;
      case 'rare': return <Crown className="w-4 h-4" />;
      case 'legendary': return <Gift className="w-4 h-4" />;
    }
  };

  const getPlantEmoji = (species: string, rarity: Plant['rarity']) => {
    const emojiMap: Record<string, string> = {
      'Sunny Sprout': '🌱',
      'Focus Fern': '🌿',
      'Productivity Pine': '🌲',
      'Mindful Moss': '🍀',
      'Crystal Cactus': '🌵',
      'Golden Bamboo': '🎋',
      'Rainbow Rose': '🌹',
      'Cosmic Crown': '👑',
    };
    return emojiMap[species] || '🌱';
  };

  const rarityStats = {
    common: state.plants.filter(p => p.rarity === 'common').length,
    uncommon: state.plants.filter(p => p.rarity === 'uncommon').length,
    rare: state.plants.filter(p => p.rarity === 'rare').length,
    legendary: state.plants.filter(p => p.rarity === 'legendary').length,
  };

  const totalPlants = state.plants.length;
  const uniqueSpecies = new Set(state.plants.map(p => p.species)).size;

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-foreground mb-2">Your Garden</h1>
        <p className="text-muted-foreground">
          {totalPlants === 0 
            ? "Complete your daily tasks to grow your first plant! 🌱" 
            : `${totalPlants} plants collected • ${uniqueSpecies} unique species`
          }
        </p>
      </div>

      {/* Garden Stats */}
      <Card className="premium-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flower className="w-5 h-5 text-primary" />
            Collection Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 sm:px-6 pb-2 sm:pb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{rarityStats.common}</div>
              <div className="text-sm text-muted-foreground">Common</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{rarityStats.uncommon}</div>
              <div className="text-sm text-muted-foreground">Uncommon</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{rarityStats.rare}</div>
              <div className="text-sm text-muted-foreground">Rare</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{rarityStats.legendary}</div>
              <div className="text-sm text-muted-foreground">Legendary</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Garden Display */}
      {totalPlants === 0 ? (
        <Card className="premium-card border-2 border-dashed border-primary/30">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <SprigCheer size="lg" className="mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Your garden is empty</h3>
            <p className="text-muted-foreground mb-4 max-w-sm">
              Complete all your daily tasks to grow your first plant! Each completed day 
              rewards you with a new plant for your collection.
            </p>
            <Button variant="outline">
              View Tasks
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {state.plants.map((plant) => (
            <Dialog key={plant.id}>
              <DialogTrigger asChild>
                <Card className="premium-card cursor-pointer hover:shadow-md transition-all duration-200 plant-grow">
                  <CardContent className="p-2 sm:p-4 text-center">
                    <div className="text-4xl mb-2">
                      {getPlantEmoji(plant.species, plant.rarity)}
                    </div>
                    <h3 className="font-medium text-sm mb-1">{plant.name}</h3>
                    <Badge 
                      variant="outline" 
                      className={`${getRarityColor(plant.rarity)} text-xs`}
                    >
                      {getRarityIcon(plant.rarity)}
                      <span className="ml-1 capitalize">{plant.rarity}</span>
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-2">
                      {plant.collectedAt.toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <span className="text-3xl">{getPlantEmoji(plant.species, plant.rarity)}</span>
                    <div>
                      <div className="text-lg">{plant.name}</div>
                      <Badge className={getRarityColor(plant.rarity)}>
                        {getRarityIcon(plant.rarity)}
                        <span className="ml-1 capitalize">{plant.rarity}</span>
                      </Badge>
                    </div>
                  </DialogTitle>
                  <DialogDescription>
                    View details about your collected plant
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <p className="text-muted-foreground">{plant.description}</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Collected</div>
                      <div className="text-muted-foreground">
                        {plant.collectedAt.toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">Growth Stage</div>
                      <div className="text-muted-foreground">Stage {plant.stage}</div>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </div>
      )}

      {/* Achievement Hint */}
      {totalPlants >= 3 && totalPlants < 5 && (
        <Card className="premium-card border-primary/20">
          <CardContent className="p-2 sm:p-4">
            <div className="flex items-center gap-3">
              <SprigCheer size="sm" />
              <div className="flex-1">
                <p className="text-sm font-medium">Almost there!</p>
                <p className="text-xs text-muted-foreground">
                  Collect {5 - totalPlants} more plants to unlock the "Green Thumb" achievement!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Collection Milestones */}
      {totalPlants > 0 && (
        <Card className="premium-card">
          <CardHeader>
            <CardTitle>Collection Milestones</CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6 pb-2 sm:pb-6">
            <div className="space-y-3">
              <div className={`flex items-center justify-between p-3 rounded-lg border ${
                totalPlants >= 1 ? 'bg-card border-accent/30' : 'bg-card border-muted/30'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">🌱</span>
                  <div>
                    <div className="font-medium">First Plant</div>
                    <div className="text-sm text-muted-foreground">Grow your first plant</div>
                  </div>
                </div>
                {totalPlants >= 1 && <Badge variant="secondary">Completed!</Badge>}
              </div>
              
              <div className={`flex items-center justify-between p-3 rounded-lg border ${
                totalPlants >= 5 ? 'bg-card border-accent/30' : 'bg-card border-muted/30'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">🌿</span>
                  <div>
                    <div className="font-medium">Green Thumb</div>
                    <div className="text-sm text-muted-foreground">Collect 5 plants</div>
                  </div>
                </div>
                {totalPlants >= 5 ? (
                  <Badge variant="secondary">Completed!</Badge>
                ) : (
                  <Badge variant="outline">{totalPlants}/5</Badge>
                )}
              </div>
              
              <div className={`flex items-center justify-between p-3 rounded-lg border ${
                totalPlants >= 10 ? 'bg-card border-accent/30' : 'bg-card border-muted/30'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">🌺</span>
                  <div>
                    <div className="font-medium">Master Gardener</div>
                    <div className="text-sm text-muted-foreground">Collect 10 plants</div>
                  </div>
                </div>
                {totalPlants >= 10 ? (
                  <Badge variant="secondary">Completed!</Badge>
                ) : (
                  <Badge variant="outline">{totalPlants}/10</Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default GardenView;