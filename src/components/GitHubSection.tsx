import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  GitFork,
  Github,
  RefreshCw,
  Search,
  Star,
  Unlink,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#3572A5',
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  SQL: '#E38C00',
  PLpgSQL: '#336791',
  C: '#555555',
  'C++': '#F34B7D',
  HTML: '#E34C26',
  CSS: '#563D7C',
  MATLAB: '#E16737',
  'Jupyter Notebook': '#DA5B0B',
};

export const GitHubSection: React.FC = () => {
  const {
    data,
    githubData,
    githubLoading,
    githubError,
    connectGithubAccount,
    disconnectGithubAccount,
    refreshGithubData,
  } = usePortfolio();

  const savedUsername = data.profile.githubUsername?.trim() || '';
  const [usernameInput, setUsernameInput] = useState(savedUsername);
  const [editingHandle, setEditingHandle] = useState(false);
  const [selectedLang, setSelectedLang] = useState<string>('All');
  const [repoSearch, setRepoSearch] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'stars'>('updated');
  const [connecting, setConnecting] = useState(false);

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim()) return;
    setConnecting(true);
    const ok = await connectGithubAccount(usernameInput);
    setConnecting(false);
    if (ok) {
      setEditingHandle(false);
      setSelectedLang('All');
    }
  };

  const languageTabs = useMemo(() => {
    if (!githubData) return ['All'];
    const langs = Array.from(
      new Set(
        githubData.repos
          .map((r) => r.language)
          .filter((l): l is string => Boolean(l))
      )
    );
    return ['All', ...langs];
  }, [githubData]);

  const filteredRepos = useMemo(() => {
    if (!githubData) return [];
    const q = repoSearch.trim().toLowerCase();
    const list = githubData.repos.filter((repo) => {
      const matchesLang = selectedLang === 'All' || repo.language === selectedLang;
      if (!matchesLang) return false;
      if (!q) return true;
      return [repo.name, repo.description || '', repo.language || '', ...repo.topics]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'stars') {
        return b.stargazersCount - a.stargazersCount;
      }
      return new Date(b.pushedAt || b.updatedAt).getTime() - new Date(a.pushedAt || a.updatedAt).getTime();
    });
  }, [githubData, selectedLang, repoSearch, sortBy]);

  const formatDate = (iso: string) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  return (
    <section
      id="github"
      className="py-16 lg:py-24 bg-white dark:bg-[#0A1322] border-b border-[#DFE4EB] dark:border-[#1F2E46]"
    >
      <div className="max-w-[1180px] mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-10">
          <div>
            <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
              Open Source &amp; Code
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
              GitHub Repositories &amp; Activity
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:justify-self-end">
            <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] max-w-md">
              Live public repositories, primary languages, and recent commits fetched directly from GitHub.
            </p>
            {savedUsername && !editingHandle && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => refreshGithubData()}
                  disabled={githubLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] hover:border-[#C9D1DC] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${githubLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsernameInput(savedUsername);
                    setEditingHandle(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] text-xs font-semibold text-[#173DA3] dark:text-[#A9C0FF] hover:border-[#C9D1DC] transition-colors cursor-pointer"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Change Account</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Connect / Update GitHub Handle Panel */}
        {(!savedUsername || editingHandle) && (
          <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] p-6 sm:p-8 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#173DA3] dark:text-[#A9C0FF]">
                  <Github className="w-4 h-4" />
                  <span>{savedUsername ? 'Update Connected GitHub Account' : 'Connect Your GitHub Account'}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                  Show Your Live GitHub Repositories Here
                </h3>
                <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] leading-relaxed">
                  Enter your GitHub username or full profile URL (for example{' '}
                  <span className="font-mono text-xs text-[#0B1A30] dark:text-[#EEF3FA]">
                    https://github.com/your-username
                  </span>
                  ). Once connected, it remains saved automatically across sessions without replacing your portrait photograph.
                </p>
              </div>

              <form
                onSubmit={handleConnectSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto lg:min-w-[420px]"
              >
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="GitHub username or profile URL"
                  aria-label="GitHub username or profile URL"
                  className="flex-1 px-4 py-2.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-sm text-[#0B1A30] dark:text-[#EEF3FA] placeholder:text-[#8A95A5] focus:outline-none focus:border-[#1F4FD1]"
                />
                <button
                  type="submit"
                  disabled={connecting || !usernameInput.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#1F4FD1] hover:bg-[#173DA3] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Github className="w-4 h-4" />
                  <span>{connecting ? 'Connecting...' : 'Connect GitHub'}</span>
                </button>
                {editingHandle && (
                  <button
                    type="button"
                    onClick={() => setEditingHandle(false)}
                    className="px-3 py-2.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#2B3D5A] text-xs font-semibold text-[#5B687A] dark:text-[#96A3B6] hover:text-[#0B1A30] dark:hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </form>
            </div>

            {savedUsername && editingHandle && (
              <div className="mt-4 pt-4 border-t border-[#DFE4EB] dark:border-[#1F2E46] flex items-center justify-between">
                <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">
                  Currently connected: <span className="font-mono text-[#0B1A30] dark:text-[#EEF3FA]">@{savedUsername}</span>
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    await disconnectGithubAccount();
                    setUsernameInput('');
                    setEditingHandle(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  <span>Disconnect</span>
                </button>
              </div>
            )}
          </div>
        )}

        {githubError && (
          <div
            role="alert"
            className="mb-8 p-4 rounded-[12px] border border-rose-500/30 bg-rose-500/10 text-sm text-rose-700 dark:text-rose-300 flex flex-wrap items-center justify-between gap-3"
          >
            <span>{githubError}</span>
            {savedUsername && (
              <button
                type="button"
                onClick={() => refreshGithubData()}
                className="text-xs font-semibold underline cursor-pointer"
              >
                Try Again
              </button>
            )}
          </div>
        )}

        {githubLoading && !githubData && savedUsername && (
          <div className="space-y-6">
            <div className="h-28 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] animate-pulse"
                />
              ))}
            </div>
          </div>
        )}

        {githubData && (
          <div className="space-y-8">
            <div className="rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#DFE4EB] dark:border-[#1F2E46]">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B687A] dark:text-[#96A3B6]">
                    <span className="font-mono font-semibold text-[#173DA3] dark:text-[#A9C0FF]">
                      @{githubData.profile.login}
                    </span>
                    {githubData.profile.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{githubData.profile.location}</span>
                      </>
                    )}
                    {githubData.profile.company && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{githubData.profile.company}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B1A30] dark:text-[#EEF3FA]">
                    {githubData.profile.name || githubData.profile.login}
                  </h3>
                  {githubData.profile.bio && (
                    <p className="text-sm text-[#2A3648] dark:text-[#C9D3E1] max-w-2xl leading-relaxed">
                      {githubData.profile.bio}
                    </p>
                  )}
                </div>

                <a
                  href={githubData.profile.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#0B1F3F] dark:bg-white text-white dark:text-[#0B1F3F] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 self-start lg:self-center"
                >
                  <Github className="w-4 h-4" />
                  <span>Open GitHub Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6">
                <div>
                  <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">Public Repositories</p>
                  <p className="font-display text-2xl font-extrabold text-[#0B1A30] dark:text-[#EEF3FA] tabular-nums mt-1">
                    {githubData.profile.publicRepos}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">Total Stars</p>
                  <p className="font-display text-2xl font-extrabold text-[#0B1A30] dark:text-[#EEF3FA] tabular-nums mt-1">
                    {githubData.totalStars}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">Total Forks</p>
                  <p className="font-display text-2xl font-extrabold text-[#0B1A30] dark:text-[#EEF3FA] tabular-nums mt-1">
                    {githubData.totalForks}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">Followers</p>
                  <p className="font-display text-2xl font-extrabold text-[#0B1A30] dark:text-[#EEF3FA] tabular-nums mt-1">
                    {githubData.profile.followers}
                  </p>
                </div>
              </div>

              {githubData.languages.length > 0 && (
                <div className="mt-6 pt-6 border-t border-[#DFE4EB] dark:border-[#1F2E46]">
                  <p className="text-xs font-semibold text-[#5B687A] dark:text-[#96A3B6] mb-3">
                    Primary Languages Across Owned Repositories
                  </p>
                  <div className="h-2 w-full rounded-full overflow-hidden flex bg-[#DFE4EB] dark:bg-[#1F2E46]">
                    {githubData.languages.map((lang) => (
                      <div
                        key={lang.language}
                        style={{
                          width: `${Math.max(lang.percentage, 3)}%`,
                          backgroundColor: LANGUAGE_COLORS[lang.language] || '#1F4FD1',
                        }}
                        title={`${lang.language}: ${lang.percentage}%`}
                      />
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#2A3648] dark:text-[#C9D3E1]">
                    {githubData.languages.map((lang) => (
                      <span key={lang.language} className="inline-flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: LANGUAGE_COLORS[lang.language] || '#1F4FD1',
                          }}
                        />
                        <span className="font-semibold">{lang.language}</span>
                        <span className="font-mono text-[#5B687A] dark:text-[#96A3B6] tabular-nums">
                          {lang.percentage}%
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {githubData.repos.length > 0 && (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1 p-1 rounded-[10px] bg-[#F4F6F9] dark:bg-[#0F1B2E] border border-[#DFE4EB] dark:border-[#1F2E46]">
                  {languageTabs.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSelectedLang(lang)}
                      className={`px-3 py-1.5 rounded-[7px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedLang === lang
                          ? 'bg-[#0B1F3F] dark:bg-[#1F4FD1] text-white'
                          : 'text-[#5B687A] dark:text-[#96A3B6] hover:text-[#0B1A30] dark:hover:text-white'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 md:w-64">
                    <Search className="w-4 h-4 text-[#8A95A5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={repoSearch}
                      onChange={(e) => setRepoSearch(e.target.value)}
                      placeholder="Filter repositories..."
                      aria-label="Filter GitHub repositories"
                      className="w-full pl-9 pr-3 py-2 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] text-sm text-[#0B1A30] dark:text-[#EEF3FA] placeholder:text-[#8A95A5] focus:outline-none focus:border-[#1F4FD1]"
                    />
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'updated' | 'stars')}
                    aria-label="Sort repositories"
                    className="px-3 py-2 rounded-[10px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-white dark:bg-[#0A1322] text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] focus:outline-none focus:border-[#1F4FD1] cursor-pointer"
                  >
                    <option value="updated">Recently Updated</option>
                    <option value="stars">Most Starred</option>
                  </select>
                </div>
              </div>
            )}

            {filteredRepos.length === 0 ? (
              <div className="p-10 text-center rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E]">
                <p className="text-sm text-[#5B687A] dark:text-[#96A3B6]">
                  {githubData.repos.length === 0
                    ? `No public repositories found on @${githubData.profile.login} yet.`
                    : 'No repositories match the selected language or search query.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredRepos.map((repo) => (
                  <article
                    key={repo.id}
                    className="p-6 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] hover:border-[#C9D1DC] dark:hover:border-[#2B3D5A] bg-white dark:bg-[#0A1322] transition-all hover:shadow-[0_1px_2px_rgba(11,26,48,0.05),0_8px_24px_rgba(11,26,48,0.06)] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-display text-base font-bold text-[#0B1A30] dark:text-[#EEF3FA] break-words">
                          {repo.name}
                        </h4>
                        <span className="font-mono text-[11px] text-[#8A95A5] dark:text-[#6F7C90] shrink-0">
                          {repo.archived ? 'Archived' : repo.fork ? 'Fork' : 'Public'}
                        </span>
                      </div>

                      <p className="text-sm text-[#5B687A] dark:text-[#96A3B6] mt-2.5 leading-relaxed line-clamp-3">
                        {repo.description || 'Repository source code and documentation.'}
                      </p>

                      {repo.topics.length > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-[#173DA3] dark:text-[#A9C0FF]">
                          {repo.topics.slice(0, 4).map((topic, idx) => (
                            <React.Fragment key={topic}>
                              <span>{topic}</span>
                              {idx < Math.min(repo.topics.length, 4) - 1 && (
                                <span aria-hidden="true" className="text-[#8A95A5]">
                                  ·
                                </span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#DFE4EB] dark:border-[#1F2E46] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B687A] dark:text-[#96A3B6]">
                        <div className="flex items-center gap-3">
                          {repo.language && (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1A30] dark:text-[#EEF3FA]">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{
                                  backgroundColor: LANGUAGE_COLORS[repo.language] || '#1F4FD1',
                                }}
                              />
                              {repo.language}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Star className="w-3.5 h-3.5" />
                            {repo.stargazersCount}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <GitFork className="w-3.5 h-3.5" />
                            {repo.forksCount}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] tabular-nums">
                          {formatDate(repo.pushedAt || repo.updatedAt)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 text-xs font-semibold">
                        <a
                          href={repo.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#173DA3] dark:text-[#A9C0FF] hover:underline"
                        >
                          <span>View code</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        {repo.homepage && (
                          <a
                            href={repo.homepage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#5B687A] dark:text-[#96A3B6] hover:text-[#173DA3] dark:hover:text-[#A9C0FF]"
                          >
                            <span>Live demo</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
