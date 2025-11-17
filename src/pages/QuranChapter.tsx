import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface QuranWord {
  id: number;
  position: number;
  text: string;
  char_type_name: string;
  translation: {
    text: string;
    language_name: string;
  };
  transliteration: {
    text: string;
    language_name: string;
  };
  audio_url: string | null;
}

interface QuranVerse {
  id: number;
  verse_number: number;
  verse_key: string;
  text_uthmani: string;
  words: QuranWord[];
}

interface QuranResponse {
  verses: QuranVerse[];
  pagination: {
    per_page: number;
    current_page: number;
    next_page: number | null;
    total_pages: number;
    total_records: number;
  };
}

interface ChapterInfo {
  id: number;
  name_simple: string;
  name_arabic: string;
  translated_name: {
    language_name: string;
    name: string;
  };
  verses_count: number;
}

interface RecitationAudio {
  id: number;
  verse_key: string;
  verse_number: number;
  audio_url: string;
  duration: number;
  format: string;
  segments?: {
    start: number;
    end: number;
    text: string;
  }[];
}

interface RecitationResponse {
  audio_files: RecitationAudio[];
  recitation: {
    id: number;
    reciter_name: string;
    style: string;
    translated_name: {
      language_name: string;
      name: string;
    };
  };
}

// Common recitation IDs - you can add more as needed
const RECITATIONS = [
  { id: 1, name: "Abdul Basit (Murattal)" },
  { id: 2, name: "Abdul Basit (Mujawwad)" },
  { id: 3, name: "Abdullah Basfar" },
  { id: 4, name: "Abu Bakr Ash-Shatri" },
  { id: 5, name: "Alafasy" },
  { id: 6, name: "Husary" },
  { id: 7, name: "Hudhaify" },
  { id: 8, name: "Ibrahim Al-Dossari" },
  { id: 9, name: "Maher Al Muaiqly" },
  { id: 10, name: "Minshawi" },
  { id: 11, name: "Muhammad Jibreel" },
  { id: 12, name: "Saad Al-Ghamdi" },
  { id: 13, name: "Salah Bukhatir" },
  { id: 14, name: "Salah Al Budair" },
  { id: 15, name: "Yasser Al-Dosari" },
];

const QuranChapter = () => {
  const { chapterId } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const [verses, setVerses] = useState<QuranVerse[]>([]);
  const [chapterInfo, setChapterInfo] = useState<ChapterInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<QuranResponse['pagination'] | null>(null);
  
  // Recitation state
  const [selectedRecitationId, setSelectedRecitationId] = useState<number | null>(null);
  const [recitationData, setRecitationData] = useState<RecitationResponse | null>(null);
  const [isLoadingRecitation, setIsLoadingRecitation] = useState(false);
  const [recitationError, setRecitationError] = useState<string | null>(null);
  const [isPlayingRecitation, setIsPlayingRecitation] = useState(false);
  const [currentRecitationIndex, setCurrentRecitationIndex] = useState(0);
  const recitationAudioRef = useRef<HTMLAudioElement | null>(null);

  // Default to chapter 1 (Al-Fatiha) if no chapterId provided
  const chapterNumber = chapterId ? parseInt(chapterId) : 1;

  // Fetch chapter info on mount or when chapter changes
  useEffect(() => {
    const fetchChapterInfo = async () => {
      try {
        const chapterResponse = await fetch(`https://api.quran.com/api/v4/chapters/${chapterNumber}`);
        if (!chapterResponse.ok) {
          throw new Error('Failed to fetch Quran chapter');
        }
        const chapterData = await chapterResponse.json();
        setChapterInfo(chapterData.chapter);
      } catch (err) {
        console.error('Error fetching chapter info:', err);
      }
    };

    fetchChapterInfo();
    setCurrentPage(1); // Reset to page 1 when chapter changes
  }, [chapterNumber]);

  // Fetch verses for current page
  useEffect(() => {
    const fetchVerses = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch(
          `https://api.quran.com/api/v4/verses/by_chapter/${chapterNumber}?language=en&words=true&fields=text_uthmani&page=${currentPage}`
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch Quran verses');
        }
        
        const data: QuranResponse = await response.json();
        setVerses(data.verses);
        setPagination(data.pagination);
        
        // Scroll to top when page changes
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        console.error('Error fetching Quran verses:', err);
        setError(err instanceof Error ? err.message : 'Failed to load verses');
      } finally {
        setIsLoading(false);
      }
    };

    fetchVerses();
  }, [chapterNumber, currentPage]);

  // Fetch recitation when selected
  useEffect(() => {
    if (!selectedRecitationId) {
      setRecitationData(null);
      return;
    }

    const fetchRecitation = async () => {
      try {
        setIsLoadingRecitation(true);
        setRecitationError(null);
        
        const authToken = import.meta.env.VITE_QURAN_API_AUTH_TOKEN;
        const clientId = import.meta.env.VITE_QURAN_API_CLIENT_ID;

        if (!authToken || !clientId) {
          throw new Error('Quran API credentials not configured. Please set VITE_QURAN_API_AUTH_TOKEN and VITE_QURAN_API_CLIENT_ID in your .env file.');
        }

        const response = await fetch(
          `https://apis-prelive.quran.foundation/content/api/v4/recitations/${selectedRecitationId}/by_chapter/${chapterNumber}`,
          {
            headers: {
              'Accept': 'application/json',
              'x-auth-token': authToken,
              'x-client-id': clientId,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch recitation');
        }

        const data: RecitationResponse = await response.json();
        setRecitationData(data);
        setCurrentRecitationIndex(0);
      } catch (err) {
        console.error('Error fetching recitation:', err);
        setRecitationError(err instanceof Error ? err.message : 'Failed to load recitation');
        setRecitationData(null);
      } finally {
        setIsLoadingRecitation(false);
      }
    };

    fetchRecitation();
  }, [selectedRecitationId, chapterNumber]);

  // Auto-play next verse when index changes and recitation is playing
  useEffect(() => {
    // Only play if we're in playing state and have data
    if (!isPlayingRecitation || !recitationData || !recitationData.audio_files.length) {
      return;
    }

    // Stop any existing audio
    if (recitationAudioRef.current) {
      recitationAudioRef.current.pause();
      recitationAudioRef.current = null;
    }

    const audioFile = recitationData.audio_files[currentRecitationIndex];
    if (!audioFile || !audioFile.audio_url) {
      return;
    }

    const audio = new Audio(audioFile.audio_url);
    recitationAudioRef.current = audio;
    
    audio.onended = () => {
      // Move to next verse
      if (currentRecitationIndex < recitationData.audio_files.length - 1) {
        setCurrentRecitationIndex(prev => prev + 1);
      } else {
        // Finished all verses
        setIsPlayingRecitation(false);
        setCurrentRecitationIndex(0);
      }
    };

    audio.onerror = () => {
      setIsPlayingRecitation(false);
      setRecitationError('Error playing recitation audio');
    };

    audio.play().catch((err) => {
      console.error('Error playing recitation:', err);
      setIsPlayingRecitation(false);
      setRecitationError('Failed to play recitation');
    });

    // Cleanup function
    return () => {
      if (audio) {
        audio.pause();
        audio.onended = null;
        audio.onerror = null;
      }
    };
  }, [currentRecitationIndex, isPlayingRecitation, recitationData]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (recitationAudioRef.current) {
        recitationAudioRef.current.pause();
        recitationAudioRef.current = null;
      }
    };
  }, []);

  const playAudio = async (audioUrl: string | null, wordId: number) => {
    if (!audioUrl) return;
    
    // Stop currently playing audio
    if (playingAudio) {
      const currentAudio = document.querySelector(`audio[data-word-id="${playingAudio}"]`) as HTMLAudioElement;
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
    }
    
    // Try to load and play the audio with fallback URLs
    // The API returns relative paths like "wbw/001_001_001.mp3" or full URLs
    // Try different CDN paths - word-by-word audio might be in different locations
    const alternativeUrls = audioUrl.startsWith('http://') || audioUrl.startsWith('https://') 
      ? [audioUrl] // Already a full URL, use as-is
      : [
          // Try verses.quran.com first as it's the most common for word-by-word audio
          `https://verses.quran.com/${audioUrl}`,
          `https://cdn.islamic.network/quran/audio/${audioUrl}`,
          `https://cdn.islamic.network/quran/audio-surah/128/${audioUrl}`,
          `https://audio.qurancdn.com/${audioUrl}`,
        ];
    
    const tryPlayAudio = (urlIndex: number = 0): void => {
      if (urlIndex >= alternativeUrls.length) {
        console.warn('All audio URL attempts failed. Word-by-word audio may not be available for this verse.');
        setPlayingAudio(null);
        return;
      }
      
      const url = alternativeUrls[urlIndex];
      const audio = new Audio(url);
      setPlayingAudio(wordId.toString());
      audio.dataset.wordId = wordId.toString();
      
      audio.onended = () => {
        setPlayingAudio(null);
      };
      
      audio.onerror = () => {
        console.error(`Error playing audio (attempt ${urlIndex + 1}/${alternativeUrls.length}):`, url);
        // Try next alternative URL
        setPlayingAudio(null);
        setTimeout(() => tryPlayAudio(urlIndex + 1), 100);
      };
      
      audio.play().catch((err) => {
        console.error('Error playing audio:', err);
        setPlayingAudio(null);
        // Try next alternative URL on play error too
        setTimeout(() => tryPlayAudio(urlIndex + 1), 100);
      });
    };
    
    tryPlayAudio(0);
  };

  const handleRecitationPlay = () => {
    if (!recitationData || !recitationData.audio_files.length) {
      return;
    }

    // Stop any currently playing word audio
    if (playingAudio) {
      const currentAudio = document.querySelector(`audio[data-word-id="${playingAudio}"]`) as HTMLAudioElement;
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      setPlayingAudio(null);
    }

    // If already playing, pause
    if (isPlayingRecitation && recitationAudioRef.current) {
      recitationAudioRef.current.pause();
      setIsPlayingRecitation(false);
      return;
    }

    // Play from current index
    const audioFile = recitationData.audio_files[currentRecitationIndex];
    if (!audioFile || !audioFile.audio_url) {
      return;
    }

    // Start playing from current index
    // The useEffect will handle the actual playback
    setIsPlayingRecitation(true);
  };

  const handleRecitationStop = () => {
    if (recitationAudioRef.current) {
      recitationAudioRef.current.pause();
      recitationAudioRef.current.currentTime = 0;
      recitationAudioRef.current = null;
    }
    setIsPlayingRecitation(false);
    setCurrentRecitationIndex(0);
  };

  const handleRecitationChange = (recitationId: string) => {
    handleRecitationStop();
    setSelectedRecitationId(parseInt(recitationId));
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="text-gray-600 dark:text-gray-300">{t('quranChapter.loading')}</p>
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
              <Button onClick={() => navigate('/quran')} variant="outline">
                <span className="material-symbols-outlined mr-2">arrow_back</span>
                {t('quranChapter.backToChapters')}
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
              {chapterInfo ? (
                <>
                  {t('quranChapter.title')} {chapterNumber} - {chapterInfo.name_simple}
                </>
              ) : (
                `${t('quranChapter.title')} ${chapterNumber}`
              )}
            </h1>
            <div className="flex items-center gap-4">
              {chapterInfo && (
                <div
                  className="text-xl font-arabic text-right"
                  dir="rtl"
                  style={{ fontFamily: 'Amiri, "Arabic Typesetting", "Traditional Arabic", serif' }}
                >
                  {chapterInfo.name_arabic}
                </div>
              )}
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {chapterInfo?.verses_count || verses.length} {chapterInfo?.verses_count === 1 ? t('quranChapter.verse') : t('quranChapters.verses')}
              </p>
              {chapterInfo && (
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  {chapterInfo.translated_name.name}
                </p>
              )}
            </div>
          </div>
          <Button onClick={() => navigate('/quran')} variant="outline">
            <span className="material-symbols-outlined mr-2">arrow_back</span>
            {t('quranChapter.backToChapters')}
          </Button>
        </div>

        {/* Recitation Section */}
        <Card className="mb-6 bg-white dark:bg-gray-800">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-1 w-full sm:w-auto">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('quranChapter.selectRecitation')}
                </label>
                <Select
                  value={selectedRecitationId?.toString() || ""}
                  onValueChange={handleRecitationChange}
                >
                  <SelectTrigger className="w-full sm:w-[300px]">
                    <SelectValue placeholder={t('quranChapter.selectRecitation')} />
                  </SelectTrigger>
                  <SelectContent>
                    {RECITATIONS.map((recitation) => (
                      <SelectItem key={recitation.id} value={recitation.id.toString()}>
                        {recitation.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {recitationData && (
                <div className="flex items-center gap-2">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {recitationData.recitation.reciter_name}
                  </div>
                  <Button
                    onClick={handleRecitationPlay}
                    disabled={isLoadingRecitation || !recitationData.audio_files.length}
                    variant={isPlayingRecitation ? "secondary" : "default"}
                  >
                    <span className="material-symbols-outlined mr-2">
                      {isPlayingRecitation ? 'pause' : 'play_arrow'}
                    </span>
                    {isPlayingRecitation ? t('quranChapter.pauseRecitation') : t('quranChapter.playRecitation')}
                  </Button>
                  {isPlayingRecitation && (
                    <Button
                      onClick={handleRecitationStop}
                      variant="outline"
                      size="sm"
                    >
                      <span className="material-symbols-outlined mr-1">stop</span>
                      {t('quranChapter.stopRecitation')}
                    </Button>
                  )}
                </div>
              )}

              {isLoadingRecitation && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
                  {t('quranChapter.loadingRecitation')}
                </div>
              )}

              {recitationError && (
                <div className="text-sm text-red-600 dark:text-red-400">
                  {recitationError}
                </div>
              )}

              {recitationData && isPlayingRecitation && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {t('quranChapter.verse')} {currentRecitationIndex + 1} / {recitationData.audio_files.length}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Verses */}
        <div className="space-y-6 mb-8">
          {verses.map((verse) => (
            <Card key={verse.id} className="bg-white dark:bg-gray-800">
              <CardContent className="p-6">
                {/* Verse Number */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 flex items-center justify-center text-sm font-bold">
                      {verse.verse_number}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">
                      {t('quranChapter.verse')} {verse.verse_number}
                    </span>
                  </div>
                </div>

                <Separator className="mb-4" />

                {/* Arabic Text */}
                <div 
                  className="text-3xl md:text-4xl font-arabic text-right mb-6 leading-relaxed"
                  dir="rtl"
                  style={{ fontFamily: 'Amiri, "Arabic Typesetting", "Traditional Arabic", serif' }}
                >
                  {verse.text_uthmani}
                </div>

                {/* Words with Audio */}
                <div className="mb-6">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {verse.words
                      .filter(word => word.char_type_name === 'word')
                      .map((word) => (
                        <div
                          key={word.id}
                          className="group relative"
                        >
                          <button
                            onClick={() => playAudio(word.audio_url, word.id)}
                            disabled={!word.audio_url || playingAudio === word.id.toString()}
                            className={`
                              px-3 py-2 rounded-lg border transition-all
                              ${playingAudio === word.id.toString()
                                ? 'bg-primary-100 dark:bg-primary-900 border-primary-500'
                                : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
                              }
                              ${!word.audio_url ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                            `}
                          >
                            <div className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                              {word.translation.text}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 italic">
                              {word.transliteration.text}
                            </div>
                            {word.audio_url && (
                              <div className="mt-1">
                                <span className="material-symbols-outlined text-primary-500 text-sm">
                                  {playingAudio === word.id.toString() ? 'volume_up' : 'play_circle'}
                                </span>
                              </div>
                            )}
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Full Translation */}
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    <span className="font-semibold text-primary-600 dark:text-primary-400">
                      {t('quranChapter.translation')}
                    </span>{' '}
                    {verse.words
                      .filter(word => word.char_type_name === 'word')
                      .map(word => word.translation.text)
                      .join(' ')}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Pagination Controls */}
        {pagination && pagination.total_pages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1 || isLoading}
                variant="outline"
                size="sm"
              >
                <span className="material-symbols-outlined mr-1">chevron_left</span>
                {t('quranChapter.previous')}
              </Button>
              <Button
                onClick={() => setCurrentPage(prev => Math.min(pagination.total_pages, prev + 1))}
                disabled={currentPage === pagination.total_pages || isLoading}
                variant="outline"
                size="sm"
              >
                {t('quranChapter.next')}
                <span className="material-symbols-outlined ml-1">chevron_right</span>
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {t('quranChapter.page')} {pagination.current_page} {t('quranChapter.of')} {pagination.total_pages}
              </span>
            </div>

            {/* Page Number Input */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t('quranChapter.goTo')}</span>
              <input
                type="number"
                min={1}
                max={pagination.total_pages}
                value={currentPage}
                onChange={(e) => {
                  const page = parseInt(e.target.value);
                  if (page >= 1 && page <= pagination.total_pages) {
                    setCurrentPage(page);
                  }
                }}
                className="w-16 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuranChapter;

