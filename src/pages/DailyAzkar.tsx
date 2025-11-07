import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface AzkarItem {
  ID: number;
  ARABIC_TEXT: string;
  LANGUAGE_ARABIC_TRANSLATED_TEXT: string;
  TRANSLATED_TEXT: string;
  REPEAT: number;
  AUDIO: string;
}

interface AzkarResponse {
  [categoryName: string]: AzkarItem[];
}

const DailyAzkar = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const [azkar, setAzkar] = useState<AzkarItem[]>([]);
  const [categoryName, setCategoryName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playingAudio, setPlayingAudio] = useState<number | null>(null);
  const [repeatCounts, setRepeatCounts] = useState<{ [id: number]: number }>({});

  useEffect(() => {
    const fetchAzkar = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch('https://www.hisnmuslim.com/api/ar/27.json');
        
        if (!response.ok) {
          throw new Error('Failed to fetch Daily Azkar');
        }
        
        const data: AzkarResponse = await response.json();
        
        // Get the first category (usually "أذكار الصباح والمساء")
        const categoryKey = Object.keys(data)[0];
        setCategoryName(categoryKey);
        setAzkar(data[categoryKey]);
        
        // Initialize repeat counts
        const initialCounts: { [id: number]: number } = {};
        data[categoryKey].forEach((item) => {
          initialCounts[item.ID] = 0;
        });
        setRepeatCounts(initialCounts);
      } catch (err) {
        console.error('Error fetching Daily Azkar:', err);
        setError(err instanceof Error ? err.message : 'Failed to load Daily Azkar');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAzkar();
  }, []);

  const playAudio = (audioUrl: string, id: number) => {
    const audio = new Audio(audioUrl);
    
    // Stop currently playing audio
    if (playingAudio !== null) {
      const currentAudio = document.querySelector(`audio[data-azkar-id="${playingAudio}"]`) as HTMLAudioElement;
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
    }
    
    setPlayingAudio(id);
    audio.dataset.azkarId = id.toString();
    
    audio.onended = () => {
      setPlayingAudio(null);
    };
    
    audio.onerror = () => {
      setPlayingAudio(null);
      console.error('Error playing audio');
    };
    
    audio.play().catch((err) => {
      console.error('Error playing audio:', err);
      setPlayingAudio(null);
    });
  };

  const incrementRepeat = (id: number, maxRepeat: number) => {
    setRepeatCounts((prev) => {
      const current = prev[id] || 0;
      if (current < maxRepeat) {
        return { ...prev, [id]: current + 1 };
      }
      return prev;
    });
  };

  const resetRepeat = (id: number) => {
    setRepeatCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="text-gray-600 dark:text-gray-300">{t('dailyAzkar.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <span className="material-symbols-outlined text-red-500 text-4xl">error</span>
              <p className="text-gray-600 dark:text-gray-300 text-center">{error}</p>
              <Button onClick={() => navigate('/tools')} variant="outline">
                {t('dailyAzkar.backToTools')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto p-6 md:p-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-gray-900 dark:text-gray-100 text-3xl font-bold mb-2">
              {t('dailyAzkar.title')}
            </h1>
            {categoryName && (
              <div
                className="text-xl font-arabic text-right"
                dir="rtl"
                style={{ fontFamily: 'Amiri, "Arabic Typesetting", "Traditional Arabic", serif' }}
              >
                {categoryName}
              </div>
            )}
          </div>
          <Button onClick={() => navigate('/tools')} variant="outline">
            <span className="material-symbols-outlined mr-2">arrow_back</span>
            {t('dailyAzkar.backToTools')}
          </Button>
        </div>

        {/* Azkar Items */}
        <div className="space-y-6">
          {azkar.map((item) => {
            const currentCount = repeatCounts[item.ID] || 0;
            const isComplete = currentCount >= item.REPEAT;
            
            return (
              <Card key={item.ID} className="bg-white dark:bg-gray-800">
                <CardContent className="p-6">
                  {/* Arabic Text */}
                  <div 
                    className="text-2xl md:text-3xl font-arabic text-right mb-6 leading-relaxed"
                    dir="rtl"
                    style={{ fontFamily: 'Amiri, "Arabic Typesetting", "Traditional Arabic", serif' }}
                  >
                    {item.ARABIC_TEXT}
                  </div>

                  <Separator className="mb-4" />

                  {/* Repeat Counter and Controls */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          {t('dailyAzkar.repeatCount')}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`text-2xl font-bold ${
                            isComplete 
                              ? 'text-green-600 dark:text-green-400' 
                              : 'text-primary-600 dark:text-primary-400'
                          }`}>
                            {currentCount}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            / {item.REPEAT}
                          </span>
                        </div>
                      </div>
                      
                      {isComplete && (
                        <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                          <span className="material-symbols-outlined">check_circle</span>
                          <span className="text-sm font-medium">{t('dailyAzkar.complete')}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => incrementRepeat(item.ID, item.REPEAT)}
                        disabled={isComplete}
                        variant={isComplete ? "outline" : "default"}
                        size="sm"
                        className="min-w-[100px]"
                      >
                        <span className="material-symbols-outlined mr-1">add</span>
                        {isComplete ? t('dailyAzkar.done') : t('dailyAzkar.count')}
                      </Button>
                      
                      {currentCount > 0 && (
                        <Button
                          onClick={() => resetRepeat(item.ID)}
                          variant="outline"
                          size="sm"
                        >
                          <span className="material-symbols-outlined mr-1">refresh</span>
                          {t('dailyAzkar.reset')}
                        </Button>
                      )}
                      
                      {item.AUDIO && (
                        <Button
                          onClick={() => playAudio(item.AUDIO, item.ID)}
                          variant="outline"
                          size="sm"
                          className={playingAudio === item.ID ? 'bg-primary-100 dark:bg-primary-900' : ''}
                        >
                          <span className="material-symbols-outlined">
                            {playingAudio === item.ID ? 'volume_up' : 'play_circle'}
                          </span>
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {item.REPEAT > 1 && (
                    <div className="mt-4">
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            isComplete
                              ? 'bg-green-500'
                              : 'bg-primary-500'
                          }`}
                          style={{ width: `${Math.min((currentCount / item.REPEAT) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DailyAzkar;

