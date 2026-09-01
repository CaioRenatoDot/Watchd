import { useEffect, useRef, useState } from "react";
import { ChevronDown, DoorOpen, LogIn, Search, Settings, User, X } from "lucide-react";
import BrandLogo from "./BrandLogo";
import UserAvatar from "./UserAvatar";

export default function Navbar({
  currentUserName,
  isLoggedIn,
  isNavSearchOpen,
  activePage,
  onLoginClick,
  onLogout,
  onNavigate,
  onProfileClick,
  onRegisterClick,
  onSearchOpen,
  onSearchSubmit,
  onSearchClose,
  onSettingsClick,
  query,
  setQuery,
}) {
  const [isSearchFieldExpanded, setIsSearchFieldExpanded] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const searchInputRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 12);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleSearchShortcut(event) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const activeElement = document.activeElement;
      const isTyping =
        activeElement instanceof HTMLElement &&
        (activeElement.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(activeElement.tagName));

      if (isTyping) return;

      event.preventDefault();
      onSearchOpen();
      searchInputRef.current?.focus();
    }

    document.addEventListener("keydown", handleSearchShortcut);
    return () => document.removeEventListener("keydown", handleSearchShortcut);
  }, [onSearchOpen]);

  useEffect(() => {
    if (!isNavSearchOpen) {
      setIsSearchFieldExpanded(false);
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setIsSearchFieldExpanded(true);
      window.requestAnimationFrame(() => searchInputRef.current?.focus());
    }, 180);

    return () => window.clearTimeout(timer);
  }, [isNavSearchOpen]);

  useEffect(() => {
    if (!isUserMenuOpen) return undefined;

    function handleDocumentPointerDown(event) {
      if (userMenuRef.current?.contains(event.target)) return;
      setIsUserMenuOpen(false);
    }

    function handleDocumentKeyDown(event) {
      if (event.key === "Escape") setIsUserMenuOpen(false);
    }

    document.addEventListener("pointerdown", handleDocumentPointerDown);
    document.addEventListener("keydown", handleDocumentKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleDocumentPointerDown);
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [isUserMenuOpen]);

  function handleUserMenuAction(action) {
    setIsUserMenuOpen(false);
    action?.();
  }

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out ${
        isScrolled
          ? "border-hairline bg-shell/80 shadow-lg shadow-black/40 backdrop-blur-xl supports-[backdrop-filter]:bg-shell/70"
          : "border-transparent bg-shell"
      }`}
    >
      <div className="mx-auto flex max-w-6xl flex-col px-4 sm:px-5 md:min-h-16 md:flex-row md:items-center md:gap-x-6 md:px-4 md:py-0">
        <div className="flex min-h-16 w-full items-center justify-between gap-3 md:min-h-14 md:contents">
          <BrandLogo className="order-1 min-w-0 md:mr-6" />

          <div className="order-2 ml-auto flex flex-none items-center gap-2.5 md:order-4 md:ml-0">
            {isLoggedIn ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  aria-expanded={isUserMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-9 max-w-40 items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900/70 py-1 pl-1 pr-3 text-sm font-bold text-slate-200 shadow-sm shadow-black/20 transition hover:border-[#00c030]/80 hover:bg-zinc-800 hover:text-white sm:max-w-56"
                  onClick={() => setIsUserMenuOpen((isOpen) => !isOpen)}
                  type="button"
                >
                  <UserAvatar
                    className="ring-1 ring-white/15 shadow-none"
                    name={currentUserName}
                    size="nav"
                  />
                  <span className="min-w-0 truncate leading-none">{currentUserName}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 flex-none text-slate-400 transition-transform ${
                      isUserMenuOpen ? "rotate-180" : ""
                    }`}
                    strokeWidth={2.6}
                  />
                </button>

                {isUserMenuOpen && (
                  <div
                    className="absolute left-0 top-full z-50 mt-2 min-w-full overflow-hidden rounded-md border border-zinc-700/80 bg-zinc-900 py-1 shadow-xl shadow-black/50"
                    role="menu"
                  >
                    <button
                      className="flex w-full items-center gap-2 whitespace-nowrap px-3 py-2 text-left text-xs font-bold text-slate-200 transition hover:bg-zinc-800 hover:text-white"
                      onClick={() => handleUserMenuAction(onProfileClick)}
                      role="menuitem"
                      type="button"
                    >
                      <User aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" strokeWidth={2.4} />
                      View profile
                    </button>
                    <button
                      className="flex w-full items-center gap-2 whitespace-nowrap px-3 py-2 text-left text-xs font-bold text-slate-200 transition hover:bg-zinc-800 hover:text-white"
                      onClick={() => handleUserMenuAction(onSettingsClick)}
                      role="menuitem"
                      type="button"
                    >
                      <Settings aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" strokeWidth={2.4} />
                      Settings
                    </button>
                    <div className="my-1 h-px bg-zinc-800" />
                    <button
                      className="flex w-full items-center gap-2 whitespace-nowrap px-3 py-2 text-left text-xs font-bold text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                      onClick={() => handleUserMenuAction(onLogout)}
                      role="menuitem"
                      type="button"
                    >
                      <DoorOpen aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.4} />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  className="group inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-white/10 bg-zinc-900/80 px-2.5 text-sm font-medium text-slate-200 shadow-sm shadow-black/20 transition hover:border-zinc-500/80 hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00c030]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1a1a] sm:px-3"
                  onClick={onLoginClick}
                  type="button"
                >
                  <LogIn
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-white"
                    strokeWidth={2.5}
                  />
                  Sign in
                </button>
                <button
                  className="inline-flex h-9 items-center justify-center rounded-md border border-[#00c030]/70 bg-transparent px-2.5 text-sm font-medium text-[#7ee895] transition hover:border-[#00c030] hover:bg-[#00c030]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00c030]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1a1a] sm:px-3"
                  onClick={onRegisterClick}
                  type="button"
                >
                  <span className="sm:hidden">Join</span>
                  <span className="hidden sm:inline">Create account</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-x-2 border-t border-[#2e2e2e] py-1.5 md:contents md:py-0">
          <div className="order-1 flex h-11 min-w-0 flex-1 items-center justify-start gap-3 overflow-x-auto text-[12px] font-semibold uppercase tracking-[0.13em] text-[#aaa] sm:gap-4 sm:text-[13px] md:order-2 md:h-16 md:w-auto md:flex-none md:justify-start md:overflow-visible">
            <NavLink
              href="#catalog"
              isActive={activePage === "home"}
              onSelect={() => onNavigate("home")}
            >
              Series
            </NavLink>
            <NavLink
              href="#diary"
              isActive={activePage === "diary"}
              onSelect={() => onNavigate("diary")}
            >
              Diary
            </NavLink>
            <NavLink
              href="#lists"
              isActive={activePage === "lists"}
              onSelect={() => onNavigate("lists")}
            >
              Lists
            </NavLink>

            {isLoggedIn && (
              <NavLink
                href="#my-lists"
                isActive={activePage === "myLists"}
                onSelect={() => onNavigate("myLists")}
              >
                My Lists
              </NavLink>
            )}
          </div>

          <form
            className={`order-2 flex min-w-0 items-center justify-end overflow-hidden transition-all duration-300 ease-out md:order-3 md:ml-auto md:w-auto ${
              isNavSearchOpen
                ? "w-full pb-2 md:pb-0"
                : "w-9 flex-none pb-0"
            }`}
            onSubmit={onSearchSubmit}
          >
            <label className="sr-only" htmlFor="nav-search">
              Search series
            </label>
            <button
              className={`group/search grid h-9 w-9 flex-none place-items-center rounded border transition ${
                isNavSearchOpen
                  ? "border-zinc-700 bg-zinc-800 text-white"
                  : "border-transparent bg-transparent text-[#aaa] hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
              }`}
              aria-keyshortcuts="/"
              aria-label="Open search (shortcut: /)"
              onClick={onSearchOpen}
              type="button"
            >
              <Search
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 ease-out-back group-hover/search:scale-110"
                strokeWidth={2.4}
              />
            </button>
            <input
              id="nav-search"
              ref={searchInputRef}
              className={`h-9 min-w-0 rounded border border-transparent bg-[#2a2a2a] text-sm text-white outline-none transition-all duration-300 ease-out placeholder:text-[#aaa] focus:border-[#00c030] ${
                isSearchFieldExpanded
                  ? "ml-2 w-[calc(100%-44px)] px-3 opacity-100 md:w-72"
                  : "w-0 p-0 opacity-0"
              }`}
              minLength="2"
              onBlur={onSearchClose}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              required
              type="search"
              value={query}
            />

            {isSearchFieldExpanded && (
              <button
                aria-label="Clear search"
                className={`-ml-9 grid h-9 w-9 flex-none place-items-center rounded-full text-slate-500 transition-[opacity,transform,color] duration-200 ease-out-back hover:text-white ${
                  query ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0"
                }`}
                onClick={() => {
                  setQuery("");
                  searchInputRef.current?.focus();
                }}
                onMouseDown={(event) => event.preventDefault()}
                type="button"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.6} />
              </button>
            )}

            {!isSearchFieldExpanded && (
              <kbd className="ml-2 hidden h-5 select-none items-center rounded border border-zinc-700 bg-zinc-900 px-1.5 font-sans text-[10px] font-black text-zinc-500 lg:inline-flex">
                /
              </kbd>
            )}
          </form>
        </div>
      </div>
    </nav>
  );
}

/**
 * Item de navegação com sublinhado que cresce da esquerda para a direita,
 * tanto no hover quanto quando a página fica ativa.
 */
function NavLink({ children, href, isActive, onSelect }) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      className={`group relative flex h-full flex-none items-center px-2 transition-colors duration-200 hover:text-white md:px-0 ${
        isActive ? "text-white" : ""
      }`}
      href={href}
      onClick={(event) => {
        event.preventDefault();
        onSelect();
      }}
    >
      {children}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left rounded-full bg-brand transition-transform duration-300 ease-out-expo ${
          isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        }`}
      />
    </a>
  );
}
