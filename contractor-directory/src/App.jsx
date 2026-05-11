import { useEffect, useMemo, useRef, useState } from "react";
import {
  createContractor,
  createContractorEmployee,
  createContractorNote,
  deleteContractor,
  deleteContractorEmployee,
  deleteContractorNote,
  getContractors,
  getCurrentUser,
  getProjects,
  loginUser,
  registerUser,
  setAuthToken,
  updateContractor,
  updateContractorAvatar,
  updateContractorEmployee,
  updateContractorNote
} from "./services/api";
import logoUrl from "./assets/logo.png";
import pulseUrl from "./assets/pulse.png";
import LoadingCircuit from "./components/LoadingCircuit";
import {
  BookmarkIcon,
  CheckboxMark,
  FilterIcon,
  HomeIcon,
  PortalIcon,
  SidebarIcon,
  UserIcon
} from "./components/icons";
import AuthDialog from "./features/auth/AuthDialog";
import ContractorEditor from "./features/contractors/ContractorEditor";
import {
  CompanyMiniGrid,
  CompanyProfile,
  ContractorTabContent,
  EmployeeEditor,
  ProjectBoard,
  ReviewDialog,
  ShareButton
} from "./features/contractors/ContractorViews";
import {
  canEditUser,
  categories,
  contractorTabs,
  createContractorFormFromContractor,
  createContractorPayload,
  createEmployeeForm,
  createEmployeePayload,
  defaultSubcategory,
  downloadContractorCollectionExcel,
  emptyAuthForm,
  emptyContractorForm,
  emptyEmployeeForm,
  getCategoryGroups,
  getEmployeeName,
  getEmployeeSearchIndex,
  getProjectContractors,
  getRatingStats,
  getSearchIndex,
  hasContractorSection,
  normalizeContractorFromApi,
  normalizeProjectFromApi,
  projectSections,
  requiredProjects
} from "./features/contractors/model";
import DashboardHome from "./pages/DashboardHome";
import NavigationIndex from "./pages/NavigationIndex";
import UtilityView from "./pages/UtilityView";
import AvatarCropDialog from "./features/contractors/AvatarCropDialog";

export default function App() {
  const [authToken, setAuthTokenState] = useState(() =>
    localStorage.getItem("contractor-directory-token") || ""
  );
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState(emptyAuthForm);
  const [authError, setAuthError] = useState("");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("contractor-directory-theme") || "light"
  );
  const [contractors, setContractors] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState("fallback-mp-1562");
  const [activeSubcategory, setActiveSubcategory] = useState("");
  const [activeSection, setActiveSection] = useState("");
  const [expandedCategories, setExpandedCategories] = useState(() =>
    Object.fromEntries(categories.map((category) => [category.name, true]))
  );
  const [activeView, setActiveView] = useState("dashboard");
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [searchOnlyInProject, setSearchOnlyInProject] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    city: "",
    sections: [],
    categories: [],
    rating: ""
  });
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [hiddenSections, setHiddenSections] = useState(() =>
    JSON.parse(localStorage.getItem("contractor-directory-hidden-sections") || "[]")
  );
  const [hiddenCategories, setHiddenCategories] = useState(() =>
    JSON.parse(localStorage.getItem("contractor-directory-hidden-categories") || "[]")
  );
  const [projectDetailId, setProjectDetailId] = useState(null);
  const [reviewDialog, setReviewDialog] = useState(null);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingContractorId, setEditingContractorId] = useState(null);
  const [contractorForm, setContractorForm] = useState(emptyContractorForm);
  const [formError, setFormError] = useState("");
  const [savingContractor, setSavingContractor] = useState(false);
  const [collapsedProjects, setCollapsedProjects] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isEmployeeEditorOpen, setIsEmployeeEditorOpen] = useState(false);
  const [employeeForm, setEmployeeForm] = useState(emptyEmployeeForm);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [employeeFormError, setEmployeeFormError] = useState("");
  const [savingEmployee, setSavingEmployee] = useState(false);
  const [avatarCrop, setAvatarCrop] = useState(null);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [farewellDialogOpen, setFarewellDialogOpen] = useState(false);
  const projectDetailRef = useRef(null);
  const applyingHistoryRef = useRef(false);
  const lastHistoryKeyRef = useRef("");

  const canEdit = canEditUser(currentUser);

  function getNavigationState() {
    return {
      contractorDirectory: true,
      activeView,
      selectedId,
      selectedProjectId,
      activeSubcategory,
      activeSection,
      projectDetailId,
      activeTab
    };
  }

  function getNavigationUrl(state) {
    const params = new URLSearchParams();
    params.set("view", state.activeView || "dashboard");

    if (state.activeView === "company" && state.selectedId) params.set("company", state.selectedId);
    if (state.activeView === "project" && state.selectedProjectId) params.set("project", state.selectedProjectId);
    if (state.activeSubcategory) params.set("category", state.activeSubcategory);
    if (state.activeSection) params.set("section", state.activeSection);
    if (state.projectDetailId) params.set("detail", state.projectDetailId);
    if (state.activeTab && state.activeTab !== "overview") params.set("tab", state.activeTab);

    return `${window.location.pathname}#${params.toString()}`;
  }

  function applyNavigationState(state) {
    if (!state?.contractorDirectory) return;

    applyingHistoryRef.current = true;
    setActiveView(state.activeView || "dashboard");
    setSelectedId(state.selectedId || null);
    setSelectedProjectId(state.selectedProjectId || projectCatalog[0]?.id || "fallback-mp-1562");
    setActiveSubcategory(state.activeSubcategory || "");
    setActiveSection(state.activeSection || "");
    setProjectDetailId(state.projectDetailId || null);
    setActiveTab(state.activeTab || "overview");

    window.setTimeout(() => {
      applyingHistoryRef.current = false;
    }, 0);
  }

  useEffect(() => {
    localStorage.setItem("contractor-directory-theme", theme);
  }, [theme]);

  useEffect(() => {
    let icon = document.querySelector("link[rel='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }

    icon.type = "image/png";
    icon.href = logoUrl;
  }, []);

  useEffect(() => {
    function closeOpenDropdowns(event) {
      if (!event.target.closest(".filter-dropdown")) {
        document
          .querySelectorAll(".filter-dropdown[open]")
          .forEach((dropdown) => dropdown.removeAttribute("open"));
      }
    }

    document.addEventListener("click", closeOpenDropdowns);
    return () => document.removeEventListener("click", closeOpenDropdowns);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setIsFilterOpen(false);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [activeView, activeSubcategory, activeSection, selectedId, selectedProjectId, projectDetailId]);

  useEffect(() => {
    localStorage.setItem(
      "contractor-directory-hidden-sections",
      JSON.stringify(hiddenSections)
    );
  }, [hiddenSections]);

  useEffect(() => {
    localStorage.setItem(
      "contractor-directory-hidden-categories",
      JSON.stringify(hiddenCategories)
    );
  }, [hiddenCategories]);

  useEffect(() => {
    setAuthToken(authToken);

    if (!authToken) {
      return;
    }

    async function loadCurrentUser() {
      try {
        const data = await getCurrentUser();
        setCurrentUser(data.user);
      } catch (authLoadError) {
        console.error(authLoadError);
        localStorage.removeItem("contractor-directory-token");
        setAuthToken("");
        setAuthTokenState("");
        setCurrentUser(null);
      }
    }

    loadCurrentUser();
  }, [authToken]);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [contractorsData, projectsData] = await Promise.all([
          getContractors(),
          getProjects()
        ]);

        const normalizedContractors = contractorsData.contractors.map(
          normalizeContractorFromApi
        );

        setContractors(normalizedContractors);
        setProjects(projectsData.projects.map(normalizeProjectFromApi));

        if (normalizedContractors.length > 0) {
          setSelectedId(normalizedContractors[0].id);
        }
      } catch (loadError) {
        console.error(loadError);
        setError("Не удалось загрузить данные с сервера");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  useEffect(() => {
    function openHashCompany() {
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const view = params.get("view");

      if (view) {
        const section = params.get("section") || "";
        const category = params.get("category") || "";
        const companyId = params.get("company");
        const projectId = params.get("project");
        const detailId = params.get("detail");
        const tab = params.get("tab") || "overview";
        const contractor = companyId
          ? contractors.find((item) => item.id === companyId)
          : null;

        setActiveView(view);
        setActiveSubcategory(category || contractor?.subcategory || "");
        setActiveSection(section);
        setProjectDetailId(detailId);
        setActiveTab(tab);

        if (projectId) {
          setSelectedProjectId(projectId);
        }

        if (contractor) {
          setSelectedId(contractor.id);
        } else if (detailId) {
          setSelectedId(detailId);
        } else if (view === "section" && section) {
          const first = contractors.find((item) => hasContractorSection(item, section));
          if (first) {
            setSelectedId(first.id);
          }
        }

        return;
      }

      if (window.location.hash === "#favorites") {
        setActiveView("favorites");
        setActiveSubcategory("");
        setActiveSection("");
        setProjectDetailId(null);
        setActiveTab("overview");
        return;
      }

      const projectMatch = window.location.hash.match(/project=([^&]+)/);
      if (projectMatch) {
        openProject(decodeURIComponent(projectMatch[1]));
        return;
      }

      const match = window.location.hash.match(/company=([^&]+)/);
      if (!match) return;

      const contractorId = decodeURIComponent(match[1]);
      const contractor = contractors.find((item) => item.id === contractorId);
      if (!contractor) return;

      setSelectedId(contractor.id);
      setActiveSubcategory(contractor.subcategory);
      setActiveSection("");
      setProjectDetailId(null);
      setActiveView("company");
      setActiveTab("overview");
    }

    openHashCompany();
    window.addEventListener("hashchange", openHashCompany);
    return () => window.removeEventListener("hashchange", openHashCompany);
  }, [contractors]);

  useEffect(() => {
    function restoreFromHistory(event) {
      applyNavigationState(event.state);
    }

    if (!window.history.state?.contractorDirectory) {
      const state = getNavigationState();
      window.history.replaceState(state, "", getNavigationUrl(state));
      lastHistoryKeyRef.current = JSON.stringify(state);
    }

    window.addEventListener("popstate", restoreFromHistory);
    return () => window.removeEventListener("popstate", restoreFromHistory);
    // The history bootstrap should run once and use the initial route state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const projectCatalog = useMemo(() => {
    return requiredProjects.map((requiredProject) => {
      const project = projects.find((item) => item.code === requiredProject.code);
      const projectId = project?.id || requiredProject.id;
      const contractorLinks = contractors.flatMap((contractor) =>
        contractor.projects
          .filter(
            (contractorProject) =>
              contractorProject.id === projectId ||
              contractorProject.code === requiredProject.code
          )
          .map((contractorProject) => ({
            contractorId: contractor.id,
            role: contractorProject.role,
            status: contractorProject.status,
            section: contractorProject.section,
            sections: contractorProject.sections?.length
              ? contractorProject.sections
              : [contractorProject.section]
          }))
      );

      return (
        {
          ...(project || requiredProject),
          status: requiredProject.status || project?.status || "IN_PROGRESS",
          city: requiredProject.city || project?.city || "",
          contractorLinks
        }
      );
    });
  }, [contractors, projects]);

  const categoryGroups = useMemo(() => getCategoryGroups(contractors), [contractors]);
  const visibleCategoryGroups = useMemo(
    () =>
      categoryGroups
        .map((category) => ({
          ...category,
          children: category.children.filter(
            (child) => !hiddenCategories.includes(child)
          )
        }))
        .filter((category) => category.children.length > 0),
    [categoryGroups, hiddenCategories]
  );
  const visibleProjectSections = useMemo(
    () => projectSections.filter((section) => !hiddenSections.includes(section)),
    [hiddenSections]
  );
  const cityOptions = useMemo(
    () => [...new Set(contractors.map((contractor) => contractor.cityName).filter(Boolean))],
    [contractors]
  );
  const ratingOptions = [
    { value: "", label: "Рейтинг" },
    { value: "high", label: "Сначала высокий" },
    { value: "low", label: "Сначала низкий" }
  ];

  const selectedProject =
    projectCatalog.find((project) => project.id === selectedProjectId) ||
    projectCatalog[0];

  const projectContractors = useMemo(
    () => getProjectContractors(selectedProject, contractors),
    [selectedProject, contractors]
  );

  const sectionContractors = useMemo(
    () => contractors.filter((contractor) => hasContractorSection(contractor, activeSection)),
    [activeSection, contractors]
  );

  const filteredContractors = useMemo(() => {
    const query = search.trim().toLowerCase();
    const baseContractors = query
      ? searchOnlyInProject && activeView === "project"
        ? projectContractors
        : contractors
      : activeView === "favorites"
        ? contractors.filter((contractor) => favoriteIds.includes(contractor.id))
        : activeView === "project"
          ? projectContractors
          : activeView === "section"
            ? sectionContractors
          : contractors;

    const result = baseContractors.filter((contractor) => {
      const matchesCategory =
        Boolean(query) ||
        activeView !== "dashboard" ||
        !activeSubcategory ||
        contractor.subcategory === activeSubcategory;

      const matchesProject = projectCatalog.some(
        (project) =>
          `${project.code} ${project.name}`.toLowerCase().includes(query) &&
          project.contractorLinks.some((link) => link.contractorId === contractor.id)
      );
      const matchesSearch =
        !query || getSearchIndex(contractor).includes(query) || matchesProject;

      const matchesCity = !filters.city || contractor.cityName === filters.city;
      const matchesFilterSection =
        filters.sections.length === 0 ||
        filters.sections.some((section) => hasContractorSection(contractor, section));
      const matchesFilterCategory =
        filters.categories.length === 0 ||
        filters.categories.includes(contractor.subcategory);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesCity &&
        matchesFilterSection &&
        matchesFilterCategory
      );
    });

    if (filters.rating) {
      return [...result].sort((left, right) => {
        const leftRating = getRatingStats(left).average;
        const rightRating = getRatingStats(right).average;
        return filters.rating === "high"
          ? rightRating - leftRating
          : leftRating - rightRating;
      });
    }

    return result;
  }, [
    activeSubcategory,
    activeView,
    contractors,
    favoriteIds,
    projectCatalog,
    projectContractors,
    sectionContractors,
    filters,
    search,
    searchOnlyInProject
  ]);

  const hasActiveFilters =
    Boolean(filters.city) ||
    Boolean(filters.rating) ||
    filters.sections.length > 0 ||
    filters.categories.length > 0;
  const showDashboardHome =
    activeView === "dashboard" &&
    !activeSubcategory &&
    !search.trim() &&
    !hasActiveFilters;

  useEffect(() => {
    if (loading || applyingHistoryRef.current) return;

    const state = getNavigationState();
    const key = JSON.stringify(state);

    if (key === lastHistoryKeyRef.current) return;

    window.history.pushState(state, "", getNavigationUrl(state));
    lastHistoryKeyRef.current = key;
    // Navigation URLs are derived from this state list; helper identities are ignored intentionally.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeSection,
    activeSubcategory,
    activeTab,
    activeView,
    loading,
    projectDetailId,
    selectedId,
    selectedProjectId
  ]);

  const searchBaseContractors = useMemo(
    () =>
      searchOnlyInProject && activeView === "project"
        ? projectContractors
        : contractors,
    [activeView, contractors, projectContractors, searchOnlyInProject]
  );

  const searchSuggestions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return [];
    }

    const suggestions = [];

    searchBaseContractors.forEach((contractor) => {
      const companyMatches = [
        contractor.name,
        contractor.legalName,
        contractor.type,
        contractor.category,
        contractor.subcategory,
        contractor.city,
        contractor.website,
        contractor.email,
        contractor.phone,
        contractor.about,
        contractor.tags.join(" "),
        contractor.projectCodes.join(" "),
        contractor.projects
          .map((project) => `${project.code} ${project.name} ${project.role} ${project.section}`)
          .join(" ")
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);

      if (companyMatches) {
        suggestions.push({
          id: `company-${contractor.id}`,
          type: "company",
          contractorId: contractor.id,
          title: contractor.name,
          subtitle: contractor.subcategory || contractor.type || "Компания"
        });
      }

      contractor.employees.forEach((employee) => {
        if (!getEmployeeSearchIndex(employee).includes(query)) {
          return;
        }

        const employeeName = getEmployeeName(employee) || employee.email || employee.phone;

        suggestions.push({
          id: `employee-${employee.id || employeeName}-${contractor.id}`,
          type: "employee",
          contractorId: contractor.id,
          title: `${employeeName}${employee.position ? ` - ${employee.position}` : ""}`,
          subtitle: `в ${contractor.name}`
        });
      });
    });

    return suggestions.slice(0, 9);
  }, [searchBaseContractors, search]);

  const selectedContractor =
    contractors.find((contractor) => contractor.id === selectedId) ||
    filteredContractors[0] ||
    contractors[0];

  const projectDetailContractor =
    activeView === "project"
      ? contractors.find((contractor) => contractor.id === projectDetailId)
      : null;

  function showDashboard() {
    setActiveView("dashboard");
    setActiveSubcategory("");
    setSelectedProjectId(projectCatalog[0]?.id || "fallback-mp-1562");
    setActiveSection("");
    setProjectDetailId(null);
    setActiveTab("overview");
  }

  function showFavorites() {
    setActiveView("favorites");
    setActiveSubcategory("");
    setActiveSection("");
    setProjectDetailId(null);
    setActiveTab("overview");

    const firstFavorite = contractors.find((contractor) =>
      favoriteIds.includes(contractor.id)
    );

    if (firstFavorite) {
      setSelectedId(firstFavorite.id);
    }
  }

  function shouldOpenSidebarIndex() {
    return (
      isSidebarCollapsed ||
      window.matchMedia?.("(max-width: 860px)").matches
    );
  }

  function openProjectsIndex() {
    setActiveView("projectsIndex");
    setActiveSubcategory("");
    setActiveSection("");
    setProjectDetailId(null);
  }

  function openSectionsIndex() {
    setActiveView("sectionsIndex");
    setActiveSubcategory("");
    setActiveSection("");
    setProjectDetailId(null);
  }

  function openCategoriesIndex() {
    setActiveView("categoriesIndex");
    setActiveSubcategory("");
    setActiveSection("");
    setProjectDetailId(null);
  }

  function handleProjectsTitleClick() {
    if (shouldOpenSidebarIndex()) {
      openProjectsIndex();
      return;
    }

    setCollapsedProjects((prev) => !prev);
  }

  function handleSectionsTitleClick() {
    if (shouldOpenSidebarIndex()) {
      openSectionsIndex();
      return;
    }

    setCollapsedSections((prev) => !prev);
  }

  function handleCategoriesTitleClick() {
    if (shouldOpenSidebarIndex()) {
      openCategoriesIndex();
      return;
    }

    const shouldCollapse = !collapsedCategories;
    setCollapsedCategories(shouldCollapse);
    setExpandedCategories(
      Object.fromEntries(
        visibleCategoryGroups.map((category) => [category.name, !shouldCollapse])
      )
    );
  }

  function requireEditAccess() {
    if (canEdit) {
      return true;
    }

    setAuthMode(currentUser ? "login" : "register");
    setAuthError(
      currentUser
        ? "Редактирование доступно только аккаунтам с email metropolis-group.ru"
        : "Войдите или зарегистрируйтесь, чтобы редактировать данные"
    );
    setIsAuthOpen(true);
    return false;
  }

  function updateAuthField(field, value) {
    setAuthForm((prev) => ({
      ...prev,
      [field]: value
    }));
  }

  async function submitAuth(event) {
    event.preventDefault();

    try {
      setAuthLoading(true);
      setAuthError("");

      const response =
        authMode === "register"
          ? await registerUser(authForm)
          : await loginUser({
              email: authForm.email,
              password: authForm.password
            });

      localStorage.setItem("contractor-directory-token", response.token);
      setAuthToken(response.token);
      setAuthTokenState(response.token);
      setCurrentUser(response.user);
      setIsAuthOpen(false);
      setAuthForm(emptyAuthForm);
    } catch (submitError) {
      console.error(submitError);
      setAuthError(
        authMode === "register"
          ? "Не удалось зарегистрироваться"
          : "Не удалось войти"
      );
    } finally {
      setAuthLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("contractor-directory-token");
    setAuthToken("");
    setAuthTokenState("");
    setCurrentUser(null);
  }

  function openProject(projectId) {
    setSelectedProjectId(projectId);
    setActiveView("project");
    setActiveSubcategory("");
    setActiveSection("");
    setProjectDetailId(null);
    setActiveTab("overview");
  }

  function selectSubcategory(subcategory) {
    setActiveView("dashboard");
    setActiveSubcategory(subcategory);
    setActiveSection("");
    setProjectDetailId(null);
    setActiveTab("overview");

    const first = contractors.find(
      (contractor) => contractor.subcategory === subcategory
    );

    if (first) {
      setSelectedId(first.id);
    }
  }

  function selectSection(section) {
    setActiveView("section");
    setActiveSection(section);
    setActiveSubcategory("");
    setProjectDetailId(null);
    setActiveTab("overview");

    const first = contractors.find((contractor) => hasContractorSection(contractor, section));

    if (first) {
      setSelectedId(first.id);
    }
  }

  function toggleCategory(categoryName) {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryName]: !prev[categoryName]
    }));
  }

  function toggleFavorite(id) {
    setFavoriteIds((prev) =>
      prev.includes(id)
        ? prev.filter((favoriteId) => favoriteId !== id)
        : [...prev, id]
    );
  }

  function openContractorFromSearch(contractorId) {
    const contractor = contractors.find((item) => item.id === contractorId);

    if (!contractor) return;

    setSelectedId(contractor.id);
    setActiveSubcategory(contractor.subcategory);
    setActiveView("company");
    setActiveSection("");
    setActiveTab("overview");
    setProjectDetailId(null);
    setSearch("");
    setIsSearchFocused(false);
  }

  function openCompany(contractor) {
    setSelectedId(contractor.id);
    setActiveSubcategory(contractor.subcategory);
    setActiveSection("");
    setProjectDetailId(null);
    setActiveView("company");
    setActiveTab("overview");
  }

  function searchByTag(tag) {
    setSearch(tag);
    setIsSearchFocused(false);
    setActiveView("dashboard");
    setActiveSubcategory("");
    setActiveSection("");
    setProjectDetailId(null);
    setActiveTab("overview");
  }

  function selectProjectContractor(contractorId) {
    setSelectedId(contractorId);
    setProjectDetailId(contractorId);
    setActiveTab("overview");

    window.setTimeout(() => {
      projectDetailRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 40);
  }

  function toggleSectionFilter(section) {
    setFilters((prev) => ({
      ...prev,
      sections: prev.sections.includes(section)
        ? prev.sections.filter((item) => item !== section)
        : [...prev.sections, section]
    }));
  }

  function toggleCategoryFilter(category) {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((item) => item !== category)
        : [...prev.categories, category]
    }));
  }

  function closeSiblingFilterDropdowns(event) {
    if (!event.currentTarget.open) return;

    document
      .querySelectorAll(".filter-dropdown[open]")
      .forEach((dropdown) => {
        if (dropdown !== event.currentTarget) {
          dropdown.removeAttribute("open");
        }
      });
  }

  async function addNote() {
    if (!selectedContractor || !newNote.trim()) return;
    if (!requireEditAccess()) return;

    try {
      const text = newNote.trim();
      await createContractorNote(selectedContractor.id, text);

      setContractors((prev) =>
        prev.map((contractor) => {
          if (contractor.id !== selectedContractor.id) {
            return contractor;
          }

          return {
            ...contractor,
            notes: [
              {
                author: "Вы",
                role: "Команда проекта",
                date: new Date().toLocaleDateString("ru-RU"),
                text
              },
              ...contractor.notes
            ]
          };
        })
      );

      setNewNote("");
    } catch (noteError) {
      console.error(noteError);
      alert("Не удалось добавить заметку");
    }
  }

  async function updateNote(contractorId, noteId, text) {
    if (!text.trim()) return;
    if (!requireEditAccess()) return;

    try {
      const response = await updateContractorNote(contractorId, noteId, text.trim());

      setContractors((prev) =>
        prev.map((contractor) =>
          contractor.id === contractorId
            ? {
                ...contractor,
                notes: contractor.notes.map((note) =>
                  note.id === noteId
                    ? {
                        ...note,
                        text: response.note.text,
                        date: new Date(response.note.updatedAt || Date.now()).toLocaleDateString("ru-RU")
                      }
                    : note
                )
              }
            : contractor
        )
      );
    } catch (updateError) {
      console.error(updateError);
    }
  }

  async function deleteNote(contractorId, noteId) {
    if (!requireEditAccess()) return;

    try {
      await deleteContractorNote(contractorId, noteId);

      setContractors((prev) =>
        prev.map((contractor) =>
          contractor.id === contractorId
            ? {
                ...contractor,
                notes: contractor.notes.filter((note) => note.id !== noteId)
              }
            : contractor
        )
      );
    } catch (deleteError) {
      console.error(deleteError);
    }
  }

  function rateContractor(contractor, rating) {
    if (!contractor) return;
    if (!requireEditAccess()) return;

    const existingReview = contractor.notes.find(
      (note) => note.rating && note.authorId === currentUser?.id
    );

    setReviewDialog({
      contractorId: contractor.id,
      noteId: existingReview?.id || "",
      rating,
      text: existingReview?.text?.replace(/^@.+? поставил \d зв[её]зд[уы]?.?\s*/i, "") || ""
    });
  }

  async function publishReview() {
    if (!reviewDialog) return;

    const contractor = contractors.find((item) => item.id === reviewDialog.contractorId);
    if (!contractor) return;
    if (!requireEditAccess()) return;

    const author = currentUser?.name || "пользователь";
    const bodyText = reviewDialog.text.trim();
    const text = `@${author} поставил ${reviewDialog.rating} ${
      reviewDialog.rating === 1 ? "звезду" : reviewDialog.rating < 5 ? "звезды" : "звёзд"
    }${bodyText ? `. ${bodyText}` : ""}`;

    try {
      const response = reviewDialog.noteId
        ? await updateContractorNote(contractor.id, reviewDialog.noteId, text, reviewDialog.rating)
        : await createContractorNote(contractor.id, text, reviewDialog.rating);

      setContractors((prev) =>
        prev.map((item) =>
          item.id === contractor.id
            ? {
                ...item,
                notes: reviewDialog.noteId
                  ? item.notes.map((note) =>
                      note.id === reviewDialog.noteId
                        ? {
                            ...note,
                            text,
                            rating: reviewDialog.rating
                          }
                        : note
                    )
                  : [
                      {
                        id: response.note?.id || crypto.randomUUID(),
                        authorId: currentUser?.id || "",
                        author,
                        role: "Оценка подрядчика",
                        date: new Date().toLocaleDateString("ru-RU"),
                        text,
                        rating: reviewDialog.rating
                      },
                      ...item.notes
                    ]
              }
            : item
        )
      );
      setReviewDialog(null);
    } catch (ratingError) {
      console.error(ratingError);
      alert("Не удалось сохранить рейтинг");
    }
  }

  function openCreateContractor() {
    if (!requireEditAccess()) return;

    const projectIds =
      activeView === "project" && selectedProject?.id
        ? [selectedProject.id]
        : [];

    setEditingContractorId(null);
    setContractorForm({
      ...emptyContractorForm,
      subcategory: activeSubcategory || defaultSubcategory,
      projectIds
    });
    setFormError("");
    setIsEditorOpen(true);
  }

  function openEditContractor(contractor) {
    if (!requireEditAccess()) return;

    setEditingContractorId(contractor.id);
    setContractorForm(createContractorFormFromContractor(contractor));
    setFormError("");
    setIsEditorOpen(true);
  }

  function closeEditor() {
    if (savingContractor) return;

    setIsEditorOpen(false);
    setEditingContractorId(null);
    setFormError("");
  }

  function updateFormField(field, value) {
    setContractorForm((prev) => ({
      ...prev,
      [field]: value
    }));
  }

  async function saveContractor(event) {
    event.preventDefault();
    if (!requireEditAccess()) return;

    if (!contractorForm.name.trim()) {
      setFormError("Укажите название подрядчика");
      return;
    }

    if (contractorForm.subcategory === "__new__" && !contractorForm.newCategory.trim()) {
      setFormError("Укажите название новой категории");
      return;
    }

    if (contractorForm.sections.length === 0) {
      setFormError("Выберите хотя бы один раздел");
      return;
    }

    try {
      setSavingContractor(true);
      setFormError("");

      const payload = createContractorPayload(contractorForm);
      const response = editingContractorId
        ? await updateContractor(editingContractorId, payload)
        : await createContractor(payload);

      const normalizedContractor = normalizeContractorFromApi(response.contractor);
      const previousContractor = contractors.find(
        (contractor) => contractor.id === normalizedContractor.id
      );
      const nextContractor =
        previousContractor?.avatarUrl && !normalizedContractor.avatarUrl
          ? { ...normalizedContractor, avatarUrl: previousContractor.avatarUrl }
          : normalizedContractor;

      setContractors((prev) => {
        if (editingContractorId) {
          return prev.map((contractor) =>
            contractor.id === nextContractor.id ? nextContractor : contractor
          );
        }

        return [nextContractor, ...prev];
      });

      setSelectedId(nextContractor.id);
      setActiveSubcategory(nextContractor.subcategory);
      setActiveView("company");
      setCollapsedCategories(false);
      setExpandedCategories((prev) => ({
        ...prev,
        [nextContractor.category]: true,
        "Новые категории": true
      }));
      setIsEditorOpen(false);
      setEditingContractorId(null);
    } catch (saveError) {
      console.error(saveError);
      setFormError("Не удалось сохранить подрядчика");
    } finally {
      setSavingContractor(false);
    }
  }

  async function removeSelectedContractor() {
    if (!selectedContractor) return;
    if (!requireEditAccess()) return;

    const deletedContractorId = selectedContractor.id;

    const confirmed = window.confirm(
      `Удалить подрядчика "${selectedContractor.name}" из активной базы?`
    );

    if (!confirmed) return;

    try {
      await deleteContractor(deletedContractorId);

      const nextContractors = contractors.filter(
        (contractor) => contractor.id !== deletedContractorId
      );
      const nextSelected = nextContractors[0];

      setContractors(nextContractors);
      setSelectedId(nextSelected?.id || null);
      setActiveSubcategory(nextSelected?.subcategory || defaultSubcategory);
      setActiveView("dashboard");
      setProjectDetailId(null);
      setIsEditorOpen(false);
      setEditingContractorId(null);
      setFarewellDialogOpen(true);
      setFavoriteIds((prev) =>
        prev.filter((favoriteId) => favoriteId !== deletedContractorId)
      );
    } catch (deleteError) {
      console.error(deleteError);
      alert("Не удалось удалить подрядчика");
    }
  }

  function openCreateEmployee() {
    if (!requireEditAccess()) return;

    setEditingEmployeeId(null);
    setEmployeeForm(emptyEmployeeForm);
    setEmployeeFormError("");
    setIsEmployeeEditorOpen(true);
  }

  function openEditEmployee(employee) {
    if (!requireEditAccess()) return;

    setEditingEmployeeId(employee.id);
    setEmployeeForm(createEmployeeForm(employee));
    setEmployeeFormError("");
    setIsEmployeeEditorOpen(true);
  }

  function closeEmployeeEditor() {
    if (savingEmployee) return;

    setIsEmployeeEditorOpen(false);
    setEditingEmployeeId(null);
    setEmployeeFormError("");
  }

  function updateEmployeeField(field, value) {
    setEmployeeForm((prev) => ({
      ...prev,
      [field]: value
    }));
  }

  async function saveEmployee(event) {
    event.preventDefault();
    if (!selectedContractor || !requireEditAccess()) return;

    if (!employeeForm.lastName.trim() || !employeeForm.firstName.trim()) {
      setEmployeeFormError("Укажите фамилию и имя сотрудника");
      return;
    }

    try {
      setSavingEmployee(true);
      setEmployeeFormError("");

      const payload = createEmployeePayload(employeeForm);
      const response = editingEmployeeId
        ? await updateContractorEmployee(
            selectedContractor.id,
            editingEmployeeId,
            payload
          )
        : await createContractorEmployee(selectedContractor.id, payload);

      setContractors((prev) =>
        prev.map((contractor) => {
          if (contractor.id !== selectedContractor.id) {
            return contractor;
          }

          const nextEmployees = editingEmployeeId
            ? contractor.employees.map((employee) =>
                employee.id === editingEmployeeId ? response.employee : employee
              )
            : [...contractor.employees, response.employee];

          return {
            ...contractor,
            employees: nextEmployees
          };
        })
      );

      setIsEmployeeEditorOpen(false);
      setEditingEmployeeId(null);
      setEmployeeFormError("");
    } catch (employeeError) {
      console.error(employeeError);
      setEmployeeFormError("Не удалось сохранить сотрудника");
    } finally {
      setSavingEmployee(false);
    }
  }

  async function removeEmployee(employeeId) {
    if (!selectedContractor || !requireEditAccess()) return;

    const confirmed = window.confirm("Удалить сотрудника из карточки компании?");

    if (!confirmed) return;

    try {
      await deleteContractorEmployee(selectedContractor.id, employeeId);
      setContractors((prev) =>
        prev.map((contractor) =>
          contractor.id === selectedContractor.id
            ? {
                ...contractor,
                employees: contractor.employees.filter(
                  (employee) => employee.id !== employeeId
                )
              }
            : contractor
        )
      );
    } catch (employeeError) {
      console.error(employeeError);
      alert("Не удалось удалить сотрудника");
    }
  }

  function updateCompanyAvatar(event) {
    if (!selectedContractor || !requireEditAccess()) return;

    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setAvatarError("");
      setAvatarCrop({
        contractorId: selectedContractor.id,
        contractorName: selectedContractor.name,
        fileUrl: String(reader.result || "")
      });
    };

    reader.readAsDataURL(file);
  }

  async function saveCompanyAvatar(avatarUrl) {
    if (!avatarCrop) return;

    setSavingAvatar(true);
    setAvatarError("");

    try {
      const response = await updateContractorAvatar(avatarCrop.contractorId, avatarUrl);
      const normalizedContractor = normalizeContractorFromApi(response.contractor);

      setContractors((prev) =>
        prev.map((contractor) =>
          contractor.id === normalizedContractor.id
            ? normalizedContractor
            : contractor
        )
      );
      setAvatarCrop(null);
    } catch (error) {
      console.error(error);
      setAvatarError("Logo update failed");
    } finally {
      setSavingAvatar(false);
    }
  }

  function downloadDocument(type) {
    if (!selectedContractor) return;

    const content = [
      `Документ: ${type}`,
      `Подрядчик: ${selectedContractor.name}`,
      `Категория: ${selectedContractor.subcategory}`,
      `Проекты: ${selectedContractor.projectCodes.join(", ") || "нет связей"}`,
      `Контакты: ${selectedContractor.email}, ${selectedContractor.phone}`
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedContractor.name}-${type}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-card">
          <LoadingCircuit />
          <h2>Загрузка подрядчиков</h2>
          <p>Получаем подрядчиков, проекты и историю сотрудничества.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <div className="error-card">
          <h2>Не удалось загрузить данные</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!selectedContractor) {
    return (
      <div className="loading-screen">
        <div className="empty-state">
          <h2>Подрядчики не найдены</h2>
          <p>Добавьте первого подрядчика или измените поисковый запрос.</p>
          <button className="primary empty-action" onClick={openCreateContractor}>
            Добавить подрядчика
          </button>
        </div>

        {isEditorOpen && (
          <ContractorEditor
            contractorForm={contractorForm}
            formError={formError}
            isEditing={Boolean(editingContractorId)}
            projects={projectCatalog}
            categoryGroups={categoryGroups}
            savingContractor={savingContractor}
            onChange={updateFormField}
            onClose={closeEditor}
            onDelete={removeSelectedContractor}
            onSubmit={saveContractor}
          />
        )}
      </div>
    );
  }

  return (
    <div className={`app ${theme === "dark" ? "theme-dark" : ""}`}>
      <aside className={isSidebarCollapsed ? "sidebar collapsed" : "sidebar"}>
        <div className="brand">
          <img className="brand-icon" src={logoUrl} alt="" />
          <div>
            <h1>Contractor Directory</h1>
            <p>Находи. Взаимодействуй. Проектируй.</p>
          </div>
        </div>

        <div className="sidebar-scroll">
          <nav className="side-nav">
            <button
            className={activeView === "dashboard" && !activeSubcategory ? "active" : ""}
            onClick={showDashboard}
          >
              <span className="nav-icon"><HomeIcon /></span>
              <span className="nav-label">Главная</span>
            </button>
            <a
              className="pulse-link"
              href="https://hr.metropolis-group.ru/platform/dashboard"
              target="_blank"
              rel="noreferrer"
              title="Пульс"
            >
              <img className="pulse-icon" src={pulseUrl} alt="" />
            </a>
            <a href="https://mpportal.ru/#page/projects-dashboard-panel" target="_blank" rel="noreferrer">
              <span className="nav-icon"><PortalIcon /></span>
              <span className="nav-label">Портал</span>
            </a>
            <button
              className={activeView === "favorites" ? "active" : ""}
              onClick={showFavorites}
            >
              <span className="nav-icon"><BookmarkIcon /></span>
              <span className="nav-label">Избранное</span>
              <strong>{favoriteIds.length}</strong>
            </button>
          </nav>

          <button
            className="sidebar-title collapsible"
            onClick={handleProjectsTitleClick}
          >
            <span className="sidebar-title-content">
              <SidebarIcon type="projects" />
              <span>Проекты</span>
            </span>
            <span>{collapsedProjects ? "▸" : "▾"}</span>
          </button>
          {!collapsedProjects && (
            <div className="project-nav">
              {projectCatalog.map((project) => (
                <button
                  key={project.id}
                  className={
                    activeView === "project" && selectedProject?.id === project.id
                      ? "active"
                      : ""
                  }
                  onClick={() => openProject(project.id)}
                >
                  <span>
                    {project.code}
                    <em>{project.name}</em>
                  </span>
                  <small>{project.contractorLinks.length}</small>
                </button>
              ))}
            </div>
          )}

          <button
            className="sidebar-title collapsible"
            onClick={handleSectionsTitleClick}
          >
            <span className="sidebar-title-content">
              <SidebarIcon type="sections" />
              <span>Разделы</span>
            </span>
            <span>{collapsedSections ? "▸" : "▾"}</span>
          </button>
          {!collapsedSections && (
            <div className="section-nav">
              {visibleProjectSections.map((section) => (
                <button
                  key={section}
                  className={activeView === "section" && activeSection === section ? "active" : ""}
                  onClick={() => selectSection(section)}
                >
                  <span>{section}</span>
                  <small>
                    {contractors.filter((contractor) => hasContractorSection(contractor, section)).length}
                  </small>
                </button>
              ))}
            </div>
          )}

          <button
            className="sidebar-title collapsible"
            onClick={handleCategoriesTitleClick}
          >
            <span className="sidebar-title-content">
              <SidebarIcon type="categories" />
              <span>Категории</span>
            </span>
            <span>{collapsedCategories ? "▸" : "▾"}</span>
          </button>

          <div className="categories">
            {!collapsedCategories && visibleCategoryGroups.map((category) => (
              <div className="category" key={category.name}>
                <button
                  className="category-title"
                  style={{ color: category.color }}
                  onClick={() => toggleCategory(category.name)}
                >
                  <span>{category.name}</span>
                  <span className="category-arrow">
                    {expandedCategories[category.name] ? "▾" : "▸"}
                  </span>
                </button>

                {expandedCategories[category.name] && (
                  <div className="subcategory-list">
                    {category.children.map((child) => (
                      <button
                        key={child}
                        onClick={() => selectSubcategory(child)}
                        className={
                          activeView === "dashboard" && activeSubcategory === child
                            ? "subcategory active"
                            : "subcategory"
                        }
                      >
                        <span>{child}</span>
                        <span>
                          {
                            contractors.filter(
                              (contractor) => contractor.subcategory === child
                            ).length
                          }
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <button
            className="sidebar-collapse"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            title={isSidebarCollapsed ? "Развернуть меню" : "Свернуть меню"}
          >
            {isSidebarCollapsed ? "→" : "←"}
          </button>
          <button onClick={() => setActiveView("settings")}>
            <span>⚙</span>
            <span className="nav-label">Настройки</span>
          </button>
          <button onClick={() => setActiveView("help")}>
            <span>?</span>
            <span className="nav-label">Помощь</span>
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              type="button"
              onClick={showDashboard}
              className="breadcrumb-home"
            >
              {activeView === "project"
                ? selectedProject?.code
                : activeView === "favorites"
                  ? "Избранное"
                  : activeView === "projectsIndex"
                    ? "Главная"
                  : activeView === "sectionsIndex"
                    ? "Главная"
                  : activeView === "categoriesIndex"
                    ? "Главная"
                  : activeView === "section"
                    ? "Разделы"
                  : activeView === "company"
                    ? selectedContractor.category
                  : activeSubcategory
                    ? selectedContractor.category
                    : "Главная"}
            </button>
            <span>›</span>
            <strong>
              {activeView === "project"
                ? selectedProject?.name
                : activeView === "projectsIndex"
                  ? "Проекты"
                : activeView === "sectionsIndex"
                  ? "Разделы"
                : activeView === "categoriesIndex"
                  ? "Категории"
                : activeView === "section"
                  ? activeSection
                : activeView === "company"
                  ? selectedContractor.subcategory
                : activeSubcategory || "Главная"}
            </strong>
          </div>

          <div className="search-wrap">
            <div className="search">
              <span>⌕</span>
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setIsSearchFocused(true);
                }}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => {
                  window.setTimeout(() => setIsSearchFocused(false), 140);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && searchSuggestions[0]) {
                    openContractorFromSearch(searchSuggestions[0].contractorId);
                  }
                }}
                placeholder="Поиск: подрядчик, категория, проект, ключевые слова, сотрудник"
              />
              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => {
                    setSearch("");
                    setIsSearchFocused(false);
                  }}
                  aria-label="Очистить поиск"
                >
                  ×
                </button>
              )}
            </div>

            {isSearchFocused && search.trim() && (
              <div className="search-suggestions">
                {searchSuggestions.length > 0 ? (
                  searchSuggestions.map((suggestion) => (
                    <button
                      type="button"
                      key={suggestion.id}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        openContractorFromSearch(suggestion.contractorId);
                      }}
                    >
                      <span>{suggestion.type === "employee" ? "Сотрудник" : "Компания"}</span>
                      <strong>{suggestion.title}</strong>
                      <small>{suggestion.subtitle}</small>
                    </button>
                  ))
                ) : (
                  <div className="search-suggestion-empty">
                    Ничего не найдено
                  </div>
                )}
              </div>
            )}
          </div>

          {activeView === "project" && (
            <label className="project-search-toggle">
              <input
                type="checkbox"
                checked={searchOnlyInProject}
                onChange={(event) => setSearchOnlyInProject(event.target.checked)}
              />
              Искать только в проекте
            </label>
          )}

          <button
            className="filter-button"
            onClick={() => setIsFilterOpen((prev) => !prev)}
            aria-label="Фильтры"
            title="Фильтры"
          >
            <FilterIcon />
          </button>

          <div className="topbar-controls">
            <button className="topbar-action" onClick={openCreateContractor}>
              + Добавить
            </button>

            <label className="theme-switch" title="Переключить тему">
              <input
                type="checkbox"
                checked={theme === "dark"}
                onChange={(event) => setTheme(event.target.checked ? "dark" : "light")}
              />
              <span className="slider" />
            </label>

            <div className="auth-chip">
              <button
                type="button"
                className="profile-button"
                title={currentUser ? currentUser.name : "Войти"}
                onClick={() => setIsAuthOpen(true)}
              >
                <UserIcon />
              </button>
            </div>
          </div>
        </header>

        {isFilterOpen && (
          <section className="filter-bar">
            <select
              value={filters.city}
              onChange={(event) => setFilters((prev) => ({ ...prev, city: event.target.value }))}
            >
              <option value="">Все города</option>
              {cityOptions.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <details className="filter-dropdown" onToggle={closeSiblingFilterDropdowns}>
              <summary>
                <span>Разделы</span>
                <strong>{filters.sections.length ? filters.sections.length : "Все"}</strong>
              </summary>
              <div className="filter-options">
                {projectSections.map((section) => (
                  <label className="checkbox-wrapper filter-checkbox" key={section}>
                    <input
                      type="checkbox"
                      className="check"
                      checked={filters.sections.includes(section)}
                      onChange={() => toggleSectionFilter(section)}
                    />
                    <span className="label">
                      <CheckboxMark />
                      <strong>{section}</strong>
                    </span>
                  </label>
                ))}
              </div>
            </details>
            <details className="filter-dropdown" onToggle={closeSiblingFilterDropdowns}>
              <summary>
                <span>Категории</span>
                <strong>{filters.categories.length ? filters.categories.length : "Все"}</strong>
              </summary>
              <div className="filter-options">
                {categoryGroups.flatMap((category) =>
                  category.children.map((child) => (
                    <label className="checkbox-wrapper filter-checkbox" key={child}>
                      <input
                        type="checkbox"
                        className="check"
                        checked={filters.categories.includes(child)}
                        onChange={() => toggleCategoryFilter(child)}
                      />
                      <span className="label">
                        <CheckboxMark />
                        <strong>{child}</strong>
                      </span>
                    </label>
                  ))
                )}
              </div>
            </details>
            <select
              value={filters.rating}
              onChange={(event) => setFilters((prev) => ({ ...prev, rating: event.target.value }))}
            >
              {ratingOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <button
              className="secondary compact"
              onClick={() => setFilters({ city: "", sections: [], categories: [], rating: "" })}
            >
              Сбросить
            </button>
          </section>
        )}

        {activeView === "settings" || activeView === "help" ? (
          <UtilityView
            activeView={activeView}
            contractors={contractors}
            projects={projectCatalog}
            categoryGroups={categoryGroups}
            hiddenCategories={hiddenCategories}
            hiddenSections={hiddenSections}
            onToggleCategory={(category) =>
              setHiddenCategories((prev) =>
                prev.includes(category)
                  ? prev.filter((item) => item !== category)
                  : [...prev, category]
              )
            }
            onToggleSection={(section) =>
              setHiddenSections((prev) =>
                prev.includes(section)
                  ? prev.filter((item) => item !== section)
                  : [...prev, section]
              )
            }
            onDashboard={showDashboard}
          />
        ) : (
          <>
            {activeView === "project" && (
              <ProjectBoard
                project={selectedProject}
                contractors={filteredContractors}
                selectedContractor={projectDetailContractor}
                onSelectContractor={selectProjectContractor}
              />
            )}

            {activeView === "project" && projectDetailContractor && (
              <div ref={projectDetailRef} className="project-contractor-detail">
                <CompanyProfile
                  contractor={projectDetailContractor}
                  canEdit={canEdit}
                  currentUser={currentUser}
                  favoriteIds={favoriteIds}
                  onAvatarChange={updateCompanyAvatar}
                  onFavorite={toggleFavorite}
                  onEdit={openEditContractor}
                  onRate={rateContractor}
                  onTagClick={searchByTag}
                />

                <section className="tabs">
                  {contractorTabs.map((tab) => (
                    <button
                      key={tab.id}
                      className={activeTab === tab.id ? "active" : ""}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </section>

                <ContractorTabContent
                  activeTab={activeTab}
                  contractor={projectDetailContractor}
                  canEdit={canEdit}
                  newNote={newNote}
                  onNewNoteChange={setNewNote}
                  onAddNote={addNote}
                  onUpdateNote={updateNote}
                  onDeleteNote={deleteNote}
                  onAddEmployee={openCreateEmployee}
                  onEditEmployee={openEditEmployee}
                  onDeleteEmployee={removeEmployee}
                  onDownloadDocument={downloadDocument}
                  onEdit={() => openEditContractor(projectDetailContractor)}
                  onDelete={removeSelectedContractor}
                  onSectionClick={selectSection}
                />
              </div>
            )}

            {showDashboardHome && (
              <DashboardHome
                projects={projectCatalog}
                categoryGroups={visibleCategoryGroups}
                sections={visibleProjectSections}
                contractors={contractors}
                onOpenProject={openProject}
                onSelectSubcategory={selectSubcategory}
                onSelectSection={selectSection}
                onOpenProjectsIndex={openProjectsIndex}
                onOpenCategoriesIndex={openCategoriesIndex}
                onOpenSectionsIndex={openSectionsIndex}
                onAddCompany={openCreateContractor}
              />
            )}

            {activeView === "projectsIndex" && (
              <NavigationIndex
                type="projects"
                projects={projectCatalog}
                contractors={contractors}
                onOpenProject={openProject}
              />
            )}

            {activeView === "sectionsIndex" && (
              <NavigationIndex
                type="sections"
                sections={visibleProjectSections}
                contractors={contractors}
                onSelectSection={selectSection}
              />
            )}

            {activeView === "categoriesIndex" && (
              <NavigationIndex
                type="categories"
                categoryGroups={visibleCategoryGroups}
                contractors={contractors}
                onSelectSubcategory={selectSubcategory}
              />
            )}

            {activeView === "favorites" && (
              <div className="list-toolbar">
                <div>
                  <span className="eyebrow">Избранное</span>
                  <strong>{filteredContractors.length} подрядчиков</strong>
                </div>
                <ShareButton
                  title="Избранные подрядчики"
                  url={`${window.location.origin}${window.location.pathname}#favorites`}
                  text={`Избранные подрядчики: ${window.location.origin}${window.location.pathname}#favorites`}
                  onExcel={() =>
                    downloadContractorCollectionExcel("Избранные подрядчики", filteredContractors)
                  }
                  iconOnly
                />
              </div>
            )}

            {!showDashboardHome &&
              (activeView === "dashboard" || activeView === "section" || activeView === "favorites") && (
              <CompanyMiniGrid
                contractors={filteredContractors}
                favoriteIds={favoriteIds}
                onOpen={openCompany}
                onFavorite={toggleFavorite}
              />
            )}

            {activeView === "company" && (
              <>
            <CompanyProfile
              contractor={selectedContractor}
              canEdit={canEdit}
              currentUser={currentUser}
              favoriteIds={favoriteIds}
              onAvatarChange={updateCompanyAvatar}
              onFavorite={toggleFavorite}
              onEdit={openEditContractor}
              onRate={rateContractor}
              onTagClick={searchByTag}
            />

            <section className="tabs">
              {contractorTabs.map((tab) => (
                <button
                  key={tab.id}
                  className={activeTab === tab.id ? "active" : ""}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </section>

            <ContractorTabContent
              activeTab={activeTab}
              contractor={selectedContractor}
              canEdit={canEdit}
              newNote={newNote}
              onNewNoteChange={setNewNote}
              onAddNote={addNote}
              onUpdateNote={updateNote}
              onDeleteNote={deleteNote}
              onAddEmployee={openCreateEmployee}
              onEditEmployee={openEditEmployee}
              onDeleteEmployee={removeEmployee}
              onDownloadDocument={downloadDocument}
              onEdit={() => openEditContractor(selectedContractor)}
              onDelete={removeSelectedContractor}
              onSectionClick={selectSection}
            />
              </>
            )}
          </>
        )}
      </main>

      {isEditorOpen && (
        <ContractorEditor
          contractorForm={contractorForm}
          formError={formError}
          isEditing={Boolean(editingContractorId)}
          projects={projectCatalog}
          categoryGroups={categoryGroups}
          savingContractor={savingContractor}
          onChange={updateFormField}
          onClose={closeEditor}
          onDelete={removeSelectedContractor}
          onSubmit={saveContractor}
        />
      )}
      {isEmployeeEditorOpen && (
        <EmployeeEditor
          employeeForm={employeeForm}
          formError={employeeFormError}
          isEditing={Boolean(editingEmployeeId)}
          savingEmployee={savingEmployee}
          onChange={updateEmployeeField}
          onClose={closeEmployeeEditor}
          onSubmit={saveEmployee}
        />
      )}
      {reviewDialog && (
        <ReviewDialog
          contractor={contractors.find((contractor) => contractor.id === reviewDialog.contractorId)}
          review={reviewDialog}
          onChange={setReviewDialog}
          onClose={() => setReviewDialog(null)}
          onPublish={publishReview}
        />
      )}
      {avatarCrop && (
        <AvatarCropDialog
          fileUrl={avatarCrop.fileUrl}
          contractorName={avatarCrop.contractorName}
          saving={savingAvatar}
          error={avatarError}
          onCancel={() => {
            if (!savingAvatar) {
              setAvatarCrop(null);
              setAvatarError("");
            }
          }}
          onConfirm={saveCompanyAvatar}
        />
      )}
      {farewellDialogOpen && (
        <div className="modal-backdrop farewell-backdrop" role="presentation">
          <div className="farewell-dialog" role="dialog" aria-modal="true">
            <h2>С КОМПАНИЕЙ ПОПРАЩАЛИСЬ</h2>
            <button
              type="button"
              className="primary"
              onClick={() => setFarewellDialogOpen(false)}
            >
              Ок
            </button>
          </div>
        </div>
      )}
      {isAuthOpen && (
        <AuthDialog
          authMode={authMode}
          authForm={authForm}
          authError={authError}
          authLoading={authLoading}
          currentUser={currentUser}
          canEdit={canEdit}
          onChange={updateAuthField}
          onClose={() => setIsAuthOpen(false)}
          onModeChange={(mode) => {
            setAuthMode(mode);
            setAuthError("");
          }}
          onSubmit={submitAuth}
          onLogout={logout}
        />
      )}
    </div>
  );
}
