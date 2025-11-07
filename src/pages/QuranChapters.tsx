import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Chapter {
  id: number;
  revelation_place: string;
  revelation_order: number;
  bismillah_pre: boolean;
  name_simple: string;
  name_complex: string;
  name_arabic: string;
  verses_count: number;
  pages: number[];
  translated_name: {
    language_name: string;
    name: string;
  };
}

interface ChaptersResponse {
  chapters: Chapter[];
}

const QuranChapters = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [filteredChapters, setFilteredChapters] = useState<Chapter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchChapters = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch('https://api.quran.com/api/v4/chapters');
        
        if (!response.ok) {
          throw new Error('Failed to fetch Quran chapters');
        }
        
        const data: ChaptersResponse = await response.json();
        setChapters(data.chapters);
        setFilteredChapters(data.chapters);
      } catch (err) {
        console.error('Error fetching Quran chapters:', err);
        setError(err instanceof Error ? err.message : 'Failed to load chapters');
      } finally {
        setIsLoading(false);
      }
    };

    fetchChapters();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredChapters(chapters);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = chapters.filter(
      (chapter) =>
        chapter.name_simple.toLowerCase().includes(query) ||
        chapter.name_arabic.includes(query) ||
        chapter.translated_name.name.toLowerCase().includes(query) ||
        chapter.id.toString().includes(query)
    );
    setFilteredChapters(filtered);
  }, [searchQuery, chapters]);

  const handleChapterClick = (chapterId: number) => {
    navigate(`/quran/chapter/${chapterId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="text-gray-600 dark:text-gray-300">{t('quranChapters.loading')}</p>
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
                {t('quranChapters.backToTools')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto p-6 md:p-8">
        {/* Header */}
        <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-gray-900 dark:text-gray-100 text-3xl font-bold mb-2">
              {t('quranChapters.title')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {filteredChapters.length} {t('quranChapters.chaptersCount')} {chapters.length} {t('quranChapters.chapters')}
            </p>
          </div>
          <Button onClick={() => navigate('/tools')} variant="outline">
            <span className="material-symbols-outlined mr-2">arrow_back</span>
            {t('quranChapters.backToTools')}
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              search
            </span>
            <Input
              type="text"
              placeholder={t('quranChapters.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-full"
            />
          </div>
        </div>

        {/* Chapters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredChapters.map((chapter) => (
            <Card
              key={chapter.id}
              onClick={() => handleChapterClick(chapter.id)}
              className="bg-white dark:bg-gray-800 cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-[1.02] border border-gray-200 dark:border-gray-700"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 flex items-center justify-center text-sm font-bold">
                      {chapter.id}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {chapter.revelation_place}
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-gray-400 text-sm">
                    arrow_forward
                  </span>
                </div>

                {/* Arabic Name */}
                <div
                  className="text-2xl font-arabic text-right mb-2 leading-relaxed"
                  dir="rtl"
                  style={{ fontFamily: 'Amiri, "Arabic Typesetting", "Traditional Arabic", serif' }}
                >
                  {chapter.name_arabic}
                </div>

                {/* English Name */}
                <h3 className="text-gray-900 dark:text-gray-100 text-lg font-bold mb-1">
                  {chapter.name_simple}
                </h3>

                {/* Translated Name */}
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                  {chapter.translated_name.name}
                </p>

                {/* Verse Count */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {chapter.verses_count} {chapter.verses_count === 1 ? t('quranChapters.verse') : t('quranChapters.verses')}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                    {t('quranChapters.pages')} {chapter.pages[0]}-{chapter.pages[1]}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredChapters.length === 0 && searchQuery && (
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-gray-400 text-6xl mb-4">
              search_off
            </span>
            <p className="text-gray-600 dark:text-gray-400">
              {t('quranChapters.noResults')} "{searchQuery}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuranChapters;

