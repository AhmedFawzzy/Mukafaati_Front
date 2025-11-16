import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";

const Tools = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();

  const toolsData = [
    {
      id: "quran-practice",
      title: t('tools.quranPractice'),
      description: t('tools.quranPracticeDesc'),
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBQzBhXHER9YtC5fO_5oczws5C_wnwWdjLbLFHplDsd-7IqNEQvI2t5rFjor7Pn-1vP6y0PWLetHzesVgOtpD_oG6650reW3Y1I6D3B8-dJkmWI7yC3iyubIwX0S1l4eqowKEpIQct3q36EVrt1LZ4HAczx_Jx6CMd__u-lfCbwv-g5qWX3GIQ6dhkc_qyfQ9SGH3MbhMwFrAjTmkVOfYv1nuM49MN-CN7KOqnug7QUsIX7ZyVwh-4aGVoIWe9cVXXu1veG5XmzPhc",
      status: t('tools.open'),
      category: "Islamic Learning"
    },
    {
      id: "hadith-explorer",
      title: t('tools.hadithExplorer'),
      description: t('tools.hadithExplorerDesc'),
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDl6Cln7OW0F62hd8b_Yo1NDx43IK--8D7RmV3urj6lvXjhDSGSAmZDmrV2_VHwkjOogH3cZO9bR442zGqE_hWxEw_dqeE7t0QXpQHawyQ-ym8QoOmiZHufPclnCSChwwhVKrMULcvpRQKW7vV-Vl3LuD_bVkCOk7zmuzqO5C3fQzto8TC1MjEc5-rcGEQ9Kr48NHnjN3WiFLGx3vB20zGd2fr90uhqc_N7WUp_-rDtF_tGZLsH10mIy6tZUyIgP9wV4RMNv33O7eU",
      status: t('tools.open'),
      category: "Islamic Learning"
    },
    {
      id: "daily-azkar",
      title: t('tools.dailyAzkar'),
      description: t('tools.dailyAzkarDesc'),
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAjjJp5J7TJaK-4Dhxp1TxwvZUkY5W_2o3GeKCX8fc4RV_5mcJwabIXmemW_K6HtAMNwDNihR0m8AHiNSB5dSb6wn5SPmVyeP4UZxMM7EqNmzqQW2TzX6vNeXjzIPOIH5QvDJA-lsMPacaB9s6B-QM7HlgA8Zp93r0ZvPoDHy0m8MYKPOAl5CR74C06NBY22EFfX2sOLT_N0WyWSosYpXu_5YaQS4wRSz46y9ej1_w7CCWBBL2EHDB_XgQj0Rd6nedkPURWXOVkpWU",
      status: t('tools.open'),
      category: "Islamic Learning"
    },
    {
      id: "99-names",
      title: t('tools.99Names'),
      description: t('tools.99NamesDesc'),
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCzj2rugHCEuq8SemosiXvhOsJtcennd6alvdJkdDe5u_tqxlR4zAmjEuVy8mpYvT0_oVFNEqFRjpgkVLr8tMUIBGX-guPzs1isoKKkYcZ7A9yFaUywIIlTirsgi_s07WPnbv94FR5od0G7sqO3rItSIzU64tDE2FgkyQK3TpNc8VUOag2_zXYMTSP6xZK_dCf999WwXC-7tjiscy-nXXSvCFVB5-BtyG7WSHsrpRt4bYh4Cc4Z-Dcr0u6YwkpForsAkhkD1ikevpg",
      status: t('tools.open'),
      category: "Islamic Learning"
    },
    {
      id: "prophets-stories",
      title: t('tools.prophetsStories'),
      description: t('tools.prophetsStoriesDesc'),
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCappiM5dH3n7UdLLQGG-haLfCTKzxmHNwUYcwUEqJf7J1Lr1pSws3QWiz249yHcsKYjdQdGr2efs9TN5EQ_H6PfiEhBons0peICHojafiHAu7lohvwzHi4gIAEpvRknhLI52rw9k-m804r1W1WGuhtaAOjF_6TwcJ1cLliOmCQxFuLtrz5gXyyu4CDgwWt6EeE6vR6Z6WaIA2UCYNuHFMZdXF3ziU_sTmvgyvxRA-gI1ee1ZJ_Z1tHy4ilPuDESfDcysEt8aSyOew",
      status: t('tools.open'),
      category: "Islamic Learning"
    },
    {
      id: "math-practice",
      title: t('tools.mathPractice'),
      description: t('tools.mathPracticeDesc'),
      image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=400&fit=crop",
      status: t('tools.open'),
      category: "Educational"
    },
    {
      id: "math-teacher",
      title: t('tools.mathTeacher'),
      description: t('tools.mathTeacherDesc'),
      image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=400&fit=crop",
      status: t('tools.open'),
      category: "Educational"
    },
    {
      id: "english-teacher",
      title: t('tools.englishTeacher'),
      description: t('tools.englishTeacherDesc'),
      image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=400&fit=crop",
      status: t('tools.open'),
      category: "Educational"
    }
  ];

  const featuredTool = {
    title: t('tools.featuredTitle'),
    description: t('tools.featuredDesc'),
    subtitle: t('tools.featuredSubtitle'),
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuACZ0dOx4KNSuxrxtVgCI6ehGKJinOkwlfrjxU4rl6xZTBUnjGpREkHXcF5lBDJqKERuaRQLfGfMy69llLViulk1JiF0e2DSDFHGQYCFcbkNlFKG5cayryUBFd5vD7-k8W8iQeIKyz73cm6hC85ZTcynW_E4t3lEx0SPOkYPYodaV_OPLdykbF5bWh8Hi9qQY-Zf_uDkxMG_yjzetSMgcGPr1_BossJ_AX4W4_xjWOxqZeS39It6CczjrJ0hR8PZbd_ed49nreObbY"
  };

  const handleToolClick = (toolId: string) => {
    // Navigate to specific tool or show coming soon message
    if (toolId === 'quran-practice') {
      navigate('/quran'); // Navigate to chapters list
    } else if (toolId === 'daily-azkar') {
      navigate('/daily-azkar'); // Navigate to Daily Azkar
    } else if (toolId === 'math-teacher') {
      navigate('/chatbot/math-teacher'); // Navigate to Math Teacher chatbot
    } else if (toolId === 'english-teacher') {
      navigate('/chatbot/english-teacher'); // Navigate to English Teacher chatbot
    } else {
      console.log(`Opening tool: ${toolId}`);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto p-8">
        {/* Page Header */}
        <header className="mb-8">
          <h1 className="text-gray-900 dark:text-gray-100 text-4xl font-black leading-tight tracking-[-0.033em]">
            {t('tools.title')}
          </h1>
        </header>

        <div className="flex flex-col gap-8">
          {/* Featured Card */}
          <section className="container">
            <div className="flex flex-col items-stretch justify-start rounded-xl xl:flex-row xl:items-center shadow-lg bg-white dark:bg-gray-800 overflow-hidden">
              <div className="w-full xl:w-2/5 h-48 xl:h-full bg-center bg-no-repeat bg-cover" 
                   style={{ backgroundImage: `url("${featuredTool.image}")` }}>
              </div>
              <div className="flex w-full min-w-72 grow flex-col items-stretch justify-center gap-4 p-6">
                <h2 className="text-gray-900 dark:text-gray-100 text-xl font-bold leading-tight tracking-[-0.015em]">
                  {featuredTool.title}
                </h2>
                <div className="flex flex-col md:flex-row items-start md:items-end gap-4 justify-between">
                  <div className="flex flex-col gap-2">
                    <p className="text-gray-600 dark:text-gray-300 text-base font-normal leading-normal">
                      {featuredTool.description}
                    </p>
                    <p className="text-gray-600 dark:text-gray-300 text-base font-normal leading-normal">
                      {featuredTool.subtitle}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleToolClick('ai-recitation')}
                    className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-10 px-6 bg-primary-500 text-white text-sm font-bold leading-normal hover:bg-primary-600 transition-colors shadow-lg"
                  >
                    <span className="truncate">{t('tools.learnMore')}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Tools Grid */}
          <section>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
              {toolsData.map((tool) => (
                <div 
                  key={tool.id}
                  onClick={() => handleToolClick(tool.id)}
                  className="flex flex-col gap-4 pb-4 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300 p-4 cursor-pointer group shadow-sm bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:scale-[1.02]"
                >
                  <div className="relative overflow-hidden rounded-xl">
                    <div 
                      className="w-full bg-center bg-no-repeat aspect-square bg-cover rounded-xl transition-transform duration-300 group-hover:scale-105" 
                      style={{ backgroundImage: `url("${tool.image}")` }}
                    />
                    {/* Category badge */}
                    <div className="absolute top-3 left-3 px-2 py-1 bg-black/70 text-white text-xs font-medium rounded-full">
                      {tool.category}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-gray-900 dark:text-gray-100 text-lg font-bold leading-normal group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {tool.title}
                      </h3>
                      <span className="material-symbols-outlined text-gray-400 group-hover:text-primary-500 transition-colors">
                        arrow_forward
                      </span>
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-300 text-sm font-normal leading-normal">
                      {tool.description}
                    </p>
                    
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-primary-600 dark:text-primary-400 text-sm font-semibold leading-normal">
                        {tool.status}
                      </span>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{t('tools.available')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Coming Soon Section */}
          <section className="mt-8">
            <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 rounded-xl p-6 border border-primary-200 dark:border-gray-600">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-xl">construction</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-gray-900 dark:text-gray-100 text-lg font-bold mb-2">
                    {t('tools.comingSoon')}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    {t('tools.comingSoonDesc')}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <button className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm font-medium">
                    {t('tools.getNotified')}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Tools;
