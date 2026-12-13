// DARK AND LIGHT MODE

const themeToggle = document.getElementById("themeToggle");

// Restore the saved theme when the page loads.
if (localStorage.getItem("portfolioTheme") === "dark") {
    document.body.classList.add("dark-mode");
}

function updateThemeButton() {
    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "Light mode";
    } else {
        themeToggle.textContent = "Dark mode";
    }
}

if (themeToggle) {
    updateThemeButton();

    themeToggle.addEventListener("click", function () {
        document.body.classList.toggle("dark-mode");

        const isDark = document.body.classList.contains("dark-mode");

        localStorage.setItem("portfolioTheme", isDark ? "dark" : "light");

        updateThemeButton();
    });
}


// LOAD PROJECTS FROM JSON

const projectContainer = document.getElementById("projectContainer");
const projectSearch = document.getElementById("projectSearch");
const projectLoading = document.getElementById("projectLoading");
const projectError = document.getElementById("projectError");
const noProjects = document.getElementById("noProjects");

let selectedCategory = "all";

function createProjectCard(project) {
    const column = document.createElement("div");
    column.className = "col-md-6 col-lg-4 project-item";
    column.dataset.category = project.category;

    const card = document.createElement("div");
    card.className = "card project-card";

    const title = document.createElement("h3");
    title.textContent = project.title;
    card.appendChild(title);

    // Shows the year only if the project has one in projects.json.
    if (project.year) {
        const year = document.createElement("p");
        year.className = "project-year";
        year.textContent = project.year;
        card.appendChild(year);
    }

    if (project.award) {
        const award = document.createElement("p");
        award.className = "project-award";
        award.textContent = project.award;
        card.appendChild(award);
    }

    const description = document.createElement("p");
    description.textContent = project.description;
    card.appendChild(description);

    const tags = document.createElement("div");
    tags.className = "project-meta";

    project.technologies.forEach(function (technology) {
        const tag = document.createElement("span");
        tag.className = "badge project-tag";
        tag.textContent = technology;
        tags.appendChild(tag);
    });

    card.appendChild(tags);
    column.appendChild(card);

    return column;
}

function filterProjects() {
    const searchTerm = projectSearch.value.toLowerCase();

    let visibleProjects = 0;

    const projectItems = projectContainer.querySelectorAll(".project-item");

    projectItems.forEach(function (item) {
        const matchesCategory =
            selectedCategory === "all" ||
            item.dataset.category === selectedCategory;

        const matchesSearch =
            item.textContent.toLowerCase().includes(searchTerm);

        const shouldShow = matchesCategory && matchesSearch;

        item.hidden = !shouldShow;

        if (shouldShow) {
            visibleProjects++;
        }
    });

    noProjects.hidden = visibleProjects !== 0;
}

async function loadProjects() {
    try {
        const response = await fetch("./data/projects.json");

        if (!response.ok) {
            throw new Error("Could not load projects");
        }

        const projects = await response.json();

        if (!Array.isArray(projects)) {
            throw new Error("Invalid project data");
        }

        const projectFragment = document.createDocumentFragment();

        projects.forEach(function (project) {
            projectFragment.appendChild(createProjectCard(project));
        });

        projectContainer.replaceChildren(projectFragment);

        projectLoading.hidden = true;
        filterProjects();

    } catch (error) {
        projectLoading.hidden = true;
        projectError.hidden = false;
        console.error("Project loading error:", error);
    }
}

// Only run on pages that have the projects section.
if (projectContainer) {
    projectSearch.addEventListener("input", filterProjects);

    document.querySelectorAll(".filter-btn").forEach(function (button) {
        button.addEventListener("click", function () {
            document.querySelector(".filter-btn.active").classList.remove("active");

            button.classList.add("active");
            selectedCategory = button.dataset.filter;

            filterProjects();
        });
    });

    loadProjects();
}


// LOAD PUBLIC GITHUB REPOSITORIES

const githubContainer = document.getElementById("githubContainer");
const githubLoading = document.getElementById("githubLoading");
const githubError = document.getElementById("githubError");
const githubEmpty = document.getElementById("githubEmpty");

async function loadGitHubRepositories() {
    try {
        const response = await fetch(
            "https://api.github.com/users/DaphneAttiogbe/repos?sort=updated&per_page=6"
        );

        if (!response.ok) {
            throw new Error("Could not load GitHub repositories");
        }

        const repositories = await response.json();

        if (!Array.isArray(repositories)) {
            throw new Error("Invalid GitHub response");
        }

        githubLoading.hidden = true;

        if (repositories.length === 0) {
            githubEmpty.hidden = false;
            return;
        }

        repositories.forEach(function (repository) {
            const column = document.createElement("div");
            column.className = "col-md-6 col-lg-4";

            const card = document.createElement("div");
            card.className = "card github-card";

            const title = document.createElement("h3");
            title.textContent = repository.name;

            const description = document.createElement("p");
            description.textContent =
                repository.description || "No description provided.";

            const language = document.createElement("p");
            language.textContent =
                "Language: " + (repository.language || "Not specified");

            const link = document.createElement("a");
            link.href = repository.html_url;
            link.textContent = "View repository";
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(language);
            card.appendChild(link);

            column.appendChild(card);
            githubContainer.appendChild(column);
        });

    } catch (error) {
        githubLoading.hidden = true;
        githubError.hidden = false;
        console.error("GitHub loading error:", error);
    }
}

if (githubContainer) {
    loadGitHubRepositories();
}


// BACK TO TOP BUTTON

const backToTop = document.getElementById("backToTop");

if (backToTop) {
    window.addEventListener("scroll", function () {
        backToTop.classList.toggle("visible", window.scrollY > 400);
    });

    backToTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}