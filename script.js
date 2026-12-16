const form = document.getElementById("mistake-form");
const mistakeList = document.getElementById("mistake-list");
const problemInput = document.getElementById("problem");
const myAnswerInput = document.getElementById("my-answer");
const correctSolutionInput = document.getElementById("correct-solution");
const problemMathPreview = document.getElementById("problem-math-preview");
const myAnswerMathPreview = document.getElementById("my-answer-math-preview");
const correctSolutionMathPreview = document.getElementById("correct-solution-math-preview");
const reflectionInput = document.getElementById("Reflection");
const topicInput = document.getElementById("topic");
const topicColorInput = document.getElementById("topic-color");
const topicOptionsList = document.getElementById("topic-options");
const mistakeTypeSelect = document.getElementById("mistake-type");
const mistakeTypeFilter = document.getElementById("mistake-type-filter");
const topicFilter = document.getElementById("topic-filter");
const reviewStatusFilter = document.getElementById("review-status-filter");
const sortOrderSelect = document.getElementById("sort-order");
const resetFiltersButton = document.getElementById("reset-filters");
const dashboardFilters = document.getElementById("dashboard-filters");
const toggleDashboardFiltersButton = document.getElementById("toggle-dashboard-filters");
const closeDashboardFiltersButton = document.getElementById("close-dashboard-filters");
const closeDashboardFiltersDoneButton = document.getElementById("close-dashboard-filters-done");
const problemSearchForm = document.getElementById("problem-search-form");
const problemSearchInput = document.getElementById("problem-search");
const clearProblemSearchButton = document.getElementById("clear-problem-search");
const searchResultsStatus = document.getElementById("search-results-status");
const topicColorSettings = document.getElementById("topic-color-settings");
const mistakeTypeColorSettings = document.getElementById("mistake-type-color-settings");
const colorBySelect = document.getElementById("color-by");
const exportCsvButton = document.getElementById("export-csv-button");
const colorFilterButton = document.getElementById("color-filter-button");
const colorFilterDialog = document.getElementById("color-filter-dialog");
const closeColorFilterButton = document.getElementById("close-color-filter");
const closeColorFilterDoneButton = document.getElementById("close-color-filter-done");
const colorByLabel = document.getElementById("color-by-label");
const topicColorPanel = document.getElementById("topic-color-panel");
const mistakeTypeColorPanel = document.getElementById("mistake-type-color-panel");
const addTopicOptionForm = document.getElementById("add-topic-option-form");
const newTopicNameInput = document.getElementById("new-topic-name");
const newTopicColorInput = document.getElementById("new-topic-color");
const addMistakeTypeOptionForm = document.getElementById("add-mistake-type-option-form");
const newMistakeTypeNameInput = document.getElementById("new-mistake-type-name");
const newMistakeTypeColorInput = document.getElementById("new-mistake-type-color");
const sidebarToggle = document.getElementById("sidebar-toggle");
const recordDialog = document.getElementById("record-dialog");
const openRecordDialogButton = document.getElementById("open-record-dialog");
const closeRecordDialogButton = document.getElementById("close-record-dialog");
const recordViewTitle = document.getElementById("record-view-title");
const submitMistakeButton = document.getElementById("submit-mistake-button");
const cancelEditButton = document.getElementById("cancel-edit-button");
const reviewNavButton = document.getElementById("review-nav-button");
const reviewNavCount = document.getElementById("review-nav-count");
const reviewRemainingCount = document.getElementById("review-remaining-count");
const reviewCompletedCount = document.getElementById("review-completed-count");
const reviewTotalCount = document.getElementById("review-total-count");
const reviewTopicSelect = document.getElementById("review-topic-select");
const reviewMistakeTypeSelect = document.getElementById(
    "review-mistake-type-select"
);
const reviewSetSummary = document.getElementById("review-set-summary");
const reviewWorkspace = document.getElementById("review-workspace");
const settingsColorBySelect = document.getElementById("settings-color-by");
const settingsSidebarCollapsed = document.getElementById("settings-sidebar-collapsed");
const settingsDataSummary = document.getElementById("settings-data-summary");
const settingsExportButton = document.getElementById("settings-export-button");
const settingsResetReviewsButton = document.getElementById("settings-reset-reviews-button");
const activityGrid = document.getElementById("activity-grid");
const viewTypeSelect = document.getElementById("view-type");
const activitySummary = document.getElementById("activity-summary");
const startReviewButton = document.getElementById("start-review-button");
const practiceTopicSelect = document.getElementById("practice-topic-select");
const practiceDifficultySelect = document.getElementById("practice-difficulty");
const practiceQuestionCountSelect = document.getElementById("practice-question-count");
const generatePracticeButton = document.getElementById("generate-practice-button");
const practiceGeneratorStatus = document.getElementById("practice-generator-status");
const generatedPractice = document.getElementById("generated-practice");
const confirmPracticeButton = document.getElementById("confirm-practice-button");

let editingMistake = null;
let reviewPosition = 0;
let activeReviewMistake = null;
let mathPreviewTimer = null;
let mathTypesetPromise = Promise.resolve();
let activeSearchQuery = "";
let recordDialogReturnFocus = null;
let recordDialogReturnMistake = null;
let recordDialogReturnCardIndex = -1;
let colorDialogReturnFocus = null;
let dashboardFiltersReturnFocus = null;
let pendingGeneratedQuestions = [];
let queuedReviewTopicFilter = null;

const SIDEBAR_COLLAPSED_KEY = "sidebarCollapsed";

function canReceiveFocus(element) {
    return element instanceof HTMLElement &&
        element.isConnected &&
        !element.hidden &&
        !element.closest("[hidden]") &&
        !element.closest("dialog:not([open])") &&
        !element.disabled;
}

function focusOnNextFrame(getTarget) {
    window.requestAnimationFrame(function () {
        const target = typeof getTarget === "function" ? getTarget() : getTarget;

        if (canReceiveFocus(target)) {
            target.focus();
        }
    });
}

function getRenderedMistakeCards() {
    return Array.from(mistakeList.querySelectorAll(".mistake-card"));
}

function findRenderedMistakeCard(mistake) {
    return getRenderedMistakeCards().find(function (card) {
        return card.mistakeRecord === mistake;
    }) || null;
}

function getDashboardCardFocusTarget(mistake, previousIndex, actionSelector) {
    const cards = getRenderedMistakeCards();
    let targetCard = findRenderedMistakeCard(mistake);

    if (!targetCard && cards.length > 0) {
        const fallbackIndex = Math.min(
            Math.max(previousIndex, 0),
            cards.length - 1
        );
        targetCard = cards[fallbackIndex];
    }

    if (targetCard) {
        return targetCard.querySelector(actionSelector) ||
            targetCard.querySelector(".card-review-action, .card-edit-action, button");
    }

    return mistakeList.querySelector(".empty-state-heading");
}

function focusDashboardAfterCardUpdate(mistake, previousIndex, actionSelector) {
    focusOnNextFrame(function () {
        return getDashboardCardFocusTarget(
            mistake,
            previousIndex,
            actionSelector
        );
    });
}

function getReviewProblemFocusTarget() {
    const reviewView = document.getElementById("review-view");

    if (reviewView.hidden) {
        return null;
    }

    return reviewWorkspace.querySelector(".review-prompt, .review-empty h2");
}

function focusReviewProblem() {
    focusOnNextFrame(getReviewProblemFocusTarget);
}

function restoreRecordDialogFocus() {
    const preferredTarget = recordDialogReturnFocus;
    const editedMistake = recordDialogReturnMistake;
    const previousCardIndex = recordDialogReturnCardIndex;

    recordDialogReturnFocus = null;
    recordDialogReturnMistake = null;
    recordDialogReturnCardIndex = -1;

    focusOnNextFrame(function () {
        if (canReceiveFocus(preferredTarget)) {
            return preferredTarget;
        }

        const homeView = document.getElementById("home-view");
        const reviewView = document.getElementById("review-view");

        if (!homeView.hidden) {
            return getDashboardCardFocusTarget(
                editedMistake,
                previousCardIndex,
                ".card-edit-action"
            ) || openRecordDialogButton;
        }

        if (!reviewView.hidden) {
            if (editedMistake && activeReviewMistake === editedMistake) {
                const reviewEditButton = reviewWorkspace.querySelector(
                    ".review-edit-action"
                );

                if (reviewEditButton) {
                    return reviewEditButton;
                }
            }

            return getReviewProblemFocusTarget();
        }

        return document.querySelector("#sidebar .nav-button.is-active");
    });
}

function setSidebarCollapsed(isCollapsed) {
    document.body.classList.toggle("sidebar-collapsed", isCollapsed);
    sidebarToggle.setAttribute("aria-expanded", String(!isCollapsed));
    sidebarToggle.setAttribute(
        "aria-label",
        isCollapsed ? "Expand sidebar" : "Collapse sidebar"
    );
    settingsSidebarCollapsed.checked = isCollapsed;
}

const savedSidebarState = loadSavedJson(SIDEBAR_COLLAPSED_KEY, false) === true;
setSidebarCollapsed(savedSidebarState);

function loadSavedJson(key, fallbackValue) {
    try {
        const savedValue = localStorage.getItem(key);

        if (!savedValue) {
            return fallbackValue;
        }

        return JSON.parse(savedValue);
    } catch (error) {
        console.warn(`Could not load saved ${key}.`, error);
        return fallbackValue;
    }
}

function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

const PRACTICE_SET_VERSION = "real-math-practice-v3";
const PREVIOUS_PRACTICE_SET_VERSION = "real-math-practice-v2";
const LEGACY_PRACTICE_SET_VERSION = "real-math-practice-v1";
const PRACTICE_SET_VERSION_KEY = "practiceSetVersion";
const PRACTICE_BACKUP_KEY = "mistakesBackupBeforePractice";

function getPracticeDate(daysAgo) {
    return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

function createOriginalPracticeMistakes() {
    return [
        {
            problem: "Solve for $x$: $3(2x - 5) + 4 = 19$.",
            myAnswer: "$x = 4$",
            correctSolution: "$3(2x - 5) + 4 = 19 \\Rightarrow 6x - 11 = 19 \\Rightarrow 6x = 30$, so $x = 5$.",
            reflection: "I combined -15 and +4 incorrectly before isolating x.",
            topic: "Algebra",
            topicColor: "#cfe0ff",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(8),
            reviewedAt: null
        },
        {
            problem: "Factor and solve: $x^2 - 5x - 14 = 0$.",
            myAnswer: "$x = 7$",
            correctSolution: "$(x - 7)(x + 2) = 0$, so $x = 7$ or $x = -2$.",
            reflection: "I stopped after finding the positive root and forgot the second factor.",
            topic: "Quadratics",
            topicColor: "#ddd5ff",
            mistakeType: "concept",
            reviewed: true,
            createdAt: getPracticeDate(7),
            reviewedAt: getPracticeDate(2)
        },
        {
            problem: "A right triangle has legs of $9$ cm and $12$ cm. Find the length of the hypotenuse.",
            myAnswer: "$21$ cm",
            correctSolution: "$c = \\sqrt{9^2 + 12^2} = \\sqrt{225} = 15$ cm.",
            reflection: "I added the side lengths instead of applying the Pythagorean theorem.",
            topic: "Geometry",
            topicColor: "#d7eddd",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(6),
            reviewedAt: null
        },
        {
            problem: "Two fair six-sided dice are rolled. What is the probability that their sum is $8$?",
            myAnswer: "$\\frac{1}{6}$",
            correctSolution: "There are $5$ favorable outcomes out of $36$: $(2,6)$, $(3,5)$, $(4,4)$, $(5,3)$, and $(6,2)$. The probability is $\\frac{5}{36}$.",
            reflection: "I treated the possible sums as equally likely instead of counting ordered outcomes.",
            topic: "Probability",
            topicColor: "#ffe2b8",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(5),
            reviewedAt: null
        },
        {
            problem: "Solve $2\\sin(\\theta) = \\sqrt{3}$ for $0 \\leq \\theta < 2\\pi$.",
            myAnswer: "$\\theta = \\frac{\\pi}{3}$",
            correctSolution: "$\\sin(\\theta) = \\frac{\\sqrt{3}}{2}$ in Quadrants I and II, so $\\theta = \\frac{\\pi}{3}$ or $\\frac{2\\pi}{3}$.",
            reflection: "I found the reference angle but did not check every quadrant in the interval.",
            topic: "Trigonometry",
            topicColor: "#ffd8dc",
            mistakeType: "misread",
            reviewed: true,
            createdAt: getPracticeDate(4),
            reviewedAt: getPracticeDate(1)
        },
        {
            problem: "Differentiate $f(x) = x^3\\sin(x)$.",
            myAnswer: "$f'(x) = 3x^2\\cos(x)$",
            correctSolution: "Using the product rule, $f'(x) = 3x^2\\sin(x) + x^3\\cos(x)$.",
            reflection: "I differentiated both factors at once instead of using the product rule.",
            topic: "Calculus",
            topicColor: "#cdecef",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(3),
            reviewedAt: null
        },
        {
            problem: "Solve the system: $2x + y = 11$ and $x - y = 1$.",
            myAnswer: "$x = 3$, $y = 5$",
            correctSolution: "Adding the equations gives $3x = 12$, so $x = 4$. Then $4 - y = 1$, so $y = 3$.",
            reflection: "I changed the sign of y incorrectly while combining the equations.",
            topic: "Systems of Equations",
            topicColor: "#e3dcf5",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(2),
            reviewedAt: null
        },
        {
            problem: "Find the mean and median of the data set $4, 7, 7, 9, 18$.",
            myAnswer: "Mean: $7$; median: $9$",
            correctSolution: "The mean is $\\frac{4 + 7 + 7 + 9 + 18}{5} = 9$. The middle value is $7$, so the median is $7$.",
            reflection: "I swapped the definitions of mean and median.",
            topic: "Statistics",
            topicColor: "#f7dfb4",
            mistakeType: "misread",
            reviewed: false,
            createdAt: getPracticeDate(1),
            reviewedAt: null
        }
    ];
}

function createAdditionalPracticeMistakes() {
    return [
        {
            problem: "Solve the inequality $5 - 2x > 11$.",
            myAnswer: "$x > -3$",
            correctSolution: "$-2x > 6$. Dividing by $-2$ reverses the inequality, so $x < -3$.",
            reflection: "I forgot to reverse the inequality sign after dividing by a negative number.",
            topic: "Algebra",
            topicColor: "#cfe0ff",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(16),
            reviewedAt: null
        },
        {
            problem: "Simplify $(3x^2y)(-2xy^3)$.",
            myAnswer: "$-6x^2y^3$",
            correctSolution: "$3(-2)x^{2+1}y^{1+3} = -6x^3y^4$.",
            reflection: "I multiplied the coefficients but forgot to add the exponents of like bases.",
            topic: "Algebra",
            topicColor: "#cfe0ff",
            mistakeType: "calculation",
            reviewed: true,
            createdAt: getPracticeDate(15),
            reviewedAt: getPracticeDate(6)
        },
        {
            problem: "Evaluate $\\int (6x^2 - 4)\\,dx$.",
            myAnswer: "$6x^3 - 4x$",
            correctSolution: "$2x^3 - 4x + C$.",
            reflection: "I increased the power of x without dividing by the new exponent, and I omitted the constant of integration.",
            topic: "Calculus",
            topicColor: "#cdecef",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(14),
            reviewedAt: null
        },
        {
            problem: "Evaluate $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$.",
            myAnswer: "The limit does not exist because substitution gives $\\frac{0}{0}$.",
            correctSolution: "$\\frac{(x - 3)(x + 3)}{x - 3} = x + 3$ for $x \\ne 3$, so the limit is $6$.",
            reflection: "I treated an indeterminate form as the final answer instead of simplifying first.",
            topic: "Calculus",
            topicColor: "#cdecef",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(13),
            reviewedAt: null
        },
        {
            problem: "Find the area of a circle with radius $6$ cm.",
            myAnswer: "$12\\pi$ cm$^2$",
            correctSolution: "$A = \\pi r^2 = \\pi(6)^2 = 36\\pi$ cm$^2$.",
            reflection: "I used the circumference formula instead of the area formula.",
            topic: "Geometry",
            topicColor: "#d7eddd",
            mistakeType: "misread",
            reviewed: true,
            createdAt: getPracticeDate(12),
            reviewedAt: getPracticeDate(5)
        },
        {
            problem: "A bag contains $5$ red and $3$ blue marbles. Two marbles are drawn without replacement. What is the probability that both are blue?",
            myAnswer: "$\\frac{9}{64}$",
            correctSolution: "$\\frac{3}{8} \\cdot \\frac{2}{7} = \\frac{3}{28}$.",
            reflection: "I reused the original probability on the second draw even though the first marble was not replaced.",
            topic: "Probability",
            topicColor: "#ffe2b8",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(11),
            reviewedAt: null
        },
        {
            problem: "Find the mean and range of the scores $72, 78, 80, 85, 95$.",
            myAnswer: "Mean: $82$; range: $17$",
            correctSolution: "The mean is $\\frac{410}{5} = 82$. The range is $95 - 72 = 23$.",
            reflection: "I subtracted the second-lowest score from the maximum instead of using the minimum.",
            topic: "Statistics",
            topicColor: "#f7dfb4",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(10),
            reviewedAt: null
        },
        {
            problem: "Find the vertex of $y = x^2 - 4x + 1$.",
            myAnswer: "$(-2, 13)$",
            correctSolution: "$x = -\\frac{b}{2a} = 2$, and $y = 2^2 - 4(2) + 1 = -3$. The vertex is $(2,-3)$.",
            reflection: "I used $\\frac{b}{2a}$ instead of $-\\frac{b}{2a}$ for the vertex's x-coordinate.",
            topic: "Quadratics",
            topicColor: "#ddd5ff",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(9),
            reviewedAt: null
        }
    ];
}

function createAnalyticsPracticeMistakes() {
    return [
        {
            problem: "Solve for $x$: $7(x - 2) = 35$.",
            myAnswer: "$x = 3$",
            correctSolution: "$x - 2 = 5$, so $x = 7$.",
            reflection: "I divided correctly, but then subtracted 2 instead of adding it.",
            topic: "Algebra",
            topicColor: "#cfe0ff",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(0),
            reviewedAt: null
        },
        {
            problem: "Solve $3x + 2 = 2x - 9$.",
            myAnswer: "$x = 11$",
            correctSolution: "Subtracting $2x$ gives $x + 2 = -9$, so $x = -11$.",
            reflection: "I overlooked the negative sign on the constant when moving terms.",
            topic: "Algebra",
            topicColor: "#cfe0ff",
            mistakeType: "misread",
            reviewed: true,
            createdAt: getPracticeDate(1),
            reviewedAt: getPracticeDate(0)
        },
        {
            problem: "A rectangle is $14$ cm long and $9$ cm wide. Find its perimeter.",
            myAnswer: "$126$ cm",
            correctSolution: "$P = 2(14 + 9) = 46$ cm.",
            reflection: "I multiplied length by width and calculated area instead of perimeter.",
            topic: "Geometry",
            topicColor: "#d7eddd",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(2),
            reviewedAt: null
        },
        {
            problem: "Find one exterior angle of a regular decagon.",
            myAnswer: "$144^\\circ$",
            correctSolution: "Exterior angles total $360^\\circ$, so each is $360^\\circ \\div 10 = 36^\\circ$.",
            reflection: "I found the interior angle even though the question asked for the exterior angle.",
            topic: "Geometry",
            topicColor: "#d7eddd",
            mistakeType: "concept",
            reviewed: true,
            createdAt: getPracticeDate(3),
            reviewedAt: getPracticeDate(1)
        },
        {
            problem: "An integer is chosen at random from $1$ through $20$. What is the probability it is a multiple of $3$?",
            myAnswer: "$\\frac{7}{20}$",
            correctSolution: "The multiples are $3, 6, 9, 12, 15,$ and $18$, so the probability is $\\frac{6}{20} = \\frac{3}{10}$.",
            reflection: "I accidentally counted 20 as a multiple of 3.",
            topic: "Probability",
            topicColor: "#ffe2b8",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(4),
            reviewedAt: null
        },
        {
            problem: "A spinner has $8$ equal sections, and $3$ are red. What is the probability of not landing on red?",
            myAnswer: "$\\frac{3}{8}$",
            correctSolution: "$5$ sections are not red, so the probability is $\\frac{5}{8}$.",
            reflection: "I answered the probability of red instead of the probability of not red.",
            topic: "Probability",
            topicColor: "#ffe2b8",
            mistakeType: "misread",
            reviewed: false,
            createdAt: getPracticeDate(5),
            reviewedAt: null
        },
        {
            problem: "Differentiate $f(x) = 5x^4 - 2x + 9$.",
            myAnswer: "$f'(x) = 5x^3 - 2$",
            correctSolution: "$f'(x) = 20x^3 - 2$.",
            reflection: "I lowered the exponent but forgot to multiply by the original exponent.",
            topic: "Calculus",
            topicColor: "#cdecef",
            mistakeType: "calculation",
            reviewed: true,
            createdAt: getPracticeDate(6),
            reviewedAt: getPracticeDate(2)
        },
        {
            problem: "Evaluate $\\int \\frac{4}{x}\\,dx$.",
            myAnswer: "$\\frac{4}{x^2} + C$",
            correctSolution: "$4\\ln|x| + C$.",
            reflection: "I tried to use the power rule without recognizing the logarithm form.",
            topic: "Calculus",
            topicColor: "#cdecef",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(7),
            reviewedAt: null
        },
        {
            problem: "Find the tangent line to $y = x^2$ at $x = 3$.",
            myAnswer: "The slope is $6$.",
            correctSolution: "The point is $(3,9)$ and the slope is $6$, so $y - 9 = 6(x - 3)$.",
            reflection: "I found the derivative but ran out of time before writing the line equation.",
            topic: "Calculus",
            topicColor: "#cdecef",
            mistakeType: "time",
            reviewed: false,
            createdAt: getPracticeDate(8),
            reviewedAt: null
        },
        {
            problem: "Find the mean of $6, 8, 10,$ and $12$.",
            myAnswer: "$10$",
            correctSolution: "$\\frac{6 + 8 + 10 + 12}{4} = \\frac{36}{4} = 9$.",
            reflection: "I added the values incorrectly before dividing by four.",
            topic: "Statistics",
            topicColor: "#f7dfb4",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(9),
            reviewedAt: null
        },
        {
            problem: "Which measure is most affected by an extremely large outlier: mean, median, or mode?",
            myAnswer: "Median",
            correctSolution: "The mean is most affected because every value contributes to the sum used to calculate it.",
            reflection: "I confused the resistant median with the more sensitive mean.",
            topic: "Statistics",
            topicColor: "#f7dfb4",
            mistakeType: "concept",
            reviewed: true,
            createdAt: getPracticeDate(10),
            reviewedAt: getPracticeDate(3)
        },
        {
            problem: "Solve $x^2 = 49$.",
            myAnswer: "$x = 7$",
            correctSolution: "$x = 7$ or $x = -7$ because both values square to $49$.",
            reflection: "I gave only the positive square root and missed the second solution.",
            topic: "Quadratics",
            topicColor: "#ddd5ff",
            mistakeType: "misread",
            reviewed: false,
            createdAt: getPracticeDate(11),
            reviewedAt: null
        },
        {
            problem: "Find the vertex of $y = x^2 + 6x + 2$ by completing the square.",
            myAnswer: "I did not finish.",
            correctSolution: "$y = (x + 3)^2 - 7$, so the vertex is $(-3,-7)$.",
            reflection: "I spent too long expanding terms and did not leave time to complete the square.",
            topic: "Quadratics",
            topicColor: "#ddd5ff",
            mistakeType: "time",
            reviewed: false,
            createdAt: getPracticeDate(12),
            reviewedAt: null
        },
        {
            problem: "Solve $\\cos(\\theta) = -\\frac{1}{2}$ for $0 \\leq \\theta < 2\\pi$.",
            myAnswer: "$\\theta = \\frac{2\\pi}{3}$",
            correctSolution: "Cosine is negative in Quadrants II and III, so $\\theta = \\frac{2\\pi}{3}$ or $\\frac{4\\pi}{3}$.",
            reflection: "I found the reference angle but checked only one quadrant.",
            topic: "Trigonometry",
            topicColor: "#ffd8dc",
            mistakeType: "concept",
            reviewed: true,
            createdAt: getPracticeDate(13),
            reviewedAt: getPracticeDate(4)
        },
        {
            problem: "Find the exact value of $\\sin(15^\\circ)$.",
            myAnswer: "$0.26$",
            correctSolution: "Using $\\sin(45^\\circ - 30^\\circ)$ gives $\\frac{\\sqrt{6} - \\sqrt{2}}{4}$.",
            reflection: "I switched to a decimal because I ran out of time deriving the exact value.",
            topic: "Trigonometry",
            topicColor: "#ffd8dc",
            mistakeType: "time",
            reviewed: false,
            createdAt: getPracticeDate(0),
            reviewedAt: null
        },
        {
            problem: "Solve the system: $3x + 2y = 16$ and $x - y = 2$.",
            myAnswer: "$x = 3$, $y = 2$",
            correctSolution: "From $x - y = 2$, $x = y + 2$. Substitution gives $5y + 6 = 16$, so $y = 2$ and $x = 4$.",
            reflection: "I substituted correctly but made an arithmetic error in the final value of x.",
            topic: "Systems of Equations",
            topicColor: "#e3dcf5",
            mistakeType: "calculation",
            reviewed: false,
            createdAt: getPracticeDate(2),
            reviewedAt: null
        },
        {
            problem: "Simplify $(x^3)^2$.",
            myAnswer: "$x^5$",
            correctSolution: "A power raised to a power multiplies the exponents, so $(x^3)^2 = x^6$.",
            reflection: "I added the exponents instead of multiplying them.",
            topic: "Algebra",
            topicColor: "#cfe0ff",
            mistakeType: "concept",
            reviewed: false,
            createdAt: getPracticeDate(4),
            reviewedAt: null
        },
        {
            problem: "A value rises from $40$ to $50$. Find the percent increase.",
            myAnswer: "$10\\%$",
            correctSolution: "The increase is $10$, and $\\frac{10}{40} \\times 100\\% = 25\\%$.",
            reflection: "I reported the numerical increase instead of comparing it with the original value.",
            topic: "Statistics",
            topicColor: "#f7dfb4",
            mistakeType: "misread",
            reviewed: false,
            createdAt: getPracticeDate(6),
            reviewedAt: null
        }
    ];
}

function createPracticeMistakes() {
    return [
        ...createOriginalPracticeMistakes(),
        ...createAdditionalPracticeMistakes(),
        ...createAnalyticsPracticeMistakes()
    ];
}

const previouslySavedMistakes = loadSavedJson("mistakes", []);
const savedPracticeSetVersion = localStorage.getItem(PRACTICE_SET_VERSION_KEY);
let savedMistakes = previouslySavedMistakes;
let newlyAddedPracticeMistakes = [];

if (savedPracticeSetVersion !== PRACTICE_SET_VERSION) {
    let practiceMistakesForUpgrade;

    if (
        savedPracticeSetVersion === PREVIOUS_PRACTICE_SET_VERSION &&
        Array.isArray(previouslySavedMistakes)
    ) {
        practiceMistakesForUpgrade = createAnalyticsPracticeMistakes();
    } else if (
        savedPracticeSetVersion === LEGACY_PRACTICE_SET_VERSION &&
        Array.isArray(previouslySavedMistakes)
    ) {
        practiceMistakesForUpgrade = [
            ...createAdditionalPracticeMistakes(),
            ...createAnalyticsPracticeMistakes()
        ];
    } else {
        if (
            Array.isArray(previouslySavedMistakes) &&
            previouslySavedMistakes.length > 0 &&
            !localStorage.getItem(PRACTICE_BACKUP_KEY)
        ) {
            localStorage.setItem(
                PRACTICE_BACKUP_KEY,
                JSON.stringify(previouslySavedMistakes)
            );
        }

        practiceMistakesForUpgrade = createPracticeMistakes();
    }

    if (Array.isArray(previouslySavedMistakes)) {
        const existingProblems = new Set(previouslySavedMistakes.map(function (mistake) {
            return mistake.problem;
        }));

        newlyAddedPracticeMistakes = practiceMistakesForUpgrade.filter(
            function (mistake) {
                return !existingProblems.has(mistake.problem);
            }
        );
        savedMistakes = [...previouslySavedMistakes, ...newlyAddedPracticeMistakes];
    } else {
        newlyAddedPracticeMistakes = practiceMistakesForUpgrade;
        savedMistakes = practiceMistakesForUpgrade;
    }

    localStorage.setItem("mistakes", JSON.stringify(savedMistakes));
    localStorage.setItem(PRACTICE_SET_VERSION_KEY, PRACTICE_SET_VERSION);
}

const mistakes = Array.isArray(savedMistakes) ? savedMistakes.filter(isRecord) : [];
const GENERATED_PRACTICE_QUEUE_KEY = "generatedPracticeQueue";
const savedGeneratedPracticeQueue = loadSavedJson(
    GENERATED_PRACTICE_QUEUE_KEY,
    []
);
const generatedPracticeQueue = Array.isArray(savedGeneratedPracticeQueue)
    ? savedGeneratedPracticeQueue.filter(isRecord)
    : [];
let loggingHistory = loadSavedJson("loggingHistory", null);

if (!Array.isArray(loggingHistory)) {
    loggingHistory = mistakes.map(function (mistake) {
        return mistake.createdAt;
    });
    localStorage.setItem("loggingHistory", JSON.stringify(loggingHistory));
} else if (newlyAddedPracticeMistakes.length > 0) {
    for (const mistake of newlyAddedPracticeMistakes) {
        loggingHistory.push(mistake.createdAt);
    }
    localStorage.setItem("loggingHistory", JSON.stringify(loggingHistory));
}

const savedTopicColors = loadSavedJson("topicColors", {});
const topicColors = isRecord(savedTopicColors)
    ? savedTopicColors
    : {};

const defaultMistakeTypeColors = {
    calculation: "#e3eeff",
    concept: "#f1f8ec",
    misread: "#fff3d6",
    time: "#fbe4e6"
};

const defaultMistakeTypeLabels = {
    calculation: "Calculation error",
    concept: "Conceptual misunderstanding",
    misread: "Misread the question",
    time: "Ran out of time"
};

const savedMistakeTypeColors = loadSavedJson("mistakeTypeColors", {});
const mistakeTypeColors = {
    ...defaultMistakeTypeColors,
    ...(isRecord(savedMistakeTypeColors) ? savedMistakeTypeColors : {})
};

const savedMistakeTypeLabels = loadSavedJson("mistakeTypeLabels", {});
const mistakeTypeLabels = {
    ...defaultMistakeTypeLabels,
    ...(isRecord(savedMistakeTypeLabels) ? savedMistakeTypeLabels : {})
};

const savedColorBy = localStorage.getItem("colorBy");
let colorBy = savedColorBy === "topic" ? "topic" : "mistakeType";
colorBySelect.value = colorBy;
settingsColorBySelect.value = colorBy;

for (const mistake of mistakes) {
    if (mistake.topic && !topicColors[mistake.topic]) {
        topicColors[mistake.topic] = mistake.topicColor || "#e3eeff";
    }

    if (mistake.mistakeType && !mistakeTypeLabels[mistake.mistakeType]) {
        mistakeTypeLabels[mistake.mistakeType] = mistake.mistakeType;
    }
}

for (const mistakeType of Object.keys(mistakeTypeColors)) {
    if (!mistakeTypeLabels[mistakeType]) {
        mistakeTypeLabels[mistakeType] = mistakeType;
    }
}
localStorage.setItem("topicColors", JSON.stringify(topicColors));
localStorage.setItem("mistakeTypeColors", JSON.stringify(mistakeTypeColors));
localStorage.setItem("mistakeTypeLabels", JSON.stringify(mistakeTypeLabels));

function renderTopicOptions() {
    topicOptionsList.textContent = "";

    for (const topic of Object.keys(topicColors).sort()) {
        const option = document.createElement("option");
        option.value = topic;
        topicOptionsList.appendChild(option);
    }

    renderTopicFilterOptions();
}

function renderTopicFilterOptions() {
    const selectedValue = topicFilter.value || "all";
    const recordedTopics = Array.from(new Set(mistakes.map(function (mistake) {
        return mistake.topic;
    }).filter(Boolean))).sort(function (first, second) {
        return first.localeCompare(second);
    });

    topicFilter.textContent = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All topics";
    topicFilter.appendChild(allOption);

    for (const topic of recordedTopics) {
        const option = document.createElement("option");
        option.value = topic;
        option.textContent = topic;
        topicFilter.appendChild(option);
    }

    topicFilter.value = recordedTopics.includes(selectedValue) ? selectedValue : "all";
}

function renderMistakeTypeOptions() {
    const selectedValue = mistakeTypeSelect.value;
    mistakeTypeSelect.textContent = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a mistake type";
    placeholder.disabled = true;
    placeholder.selected = true;
    mistakeTypeSelect.appendChild(placeholder);

    const mistakeTypes = Object.keys(mistakeTypeLabels).sort(function (first, second) {
        return mistakeTypeLabels[first].localeCompare(mistakeTypeLabels[second]);
    });

    for (const mistakeType of mistakeTypes) {
        const option = document.createElement("option");
        option.value = mistakeType;
        option.textContent = mistakeTypeLabels[mistakeType];
        mistakeTypeSelect.appendChild(option);
    }

    if (mistakeTypeLabels[selectedValue]) {
        mistakeTypeSelect.value = selectedValue;
    }
}

function renderMistakeTypeFilterOptions() {
    const selectedValue = mistakeTypeFilter.value || "all";
    mistakeTypeFilter.textContent = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All mistake types";
    mistakeTypeFilter.appendChild(allOption);

    const mistakeTypes = Object.keys(mistakeTypeLabels).sort(function (first, second) {
        return mistakeTypeLabels[first].localeCompare(mistakeTypeLabels[second]);
    });

    for (const mistakeType of mistakeTypes) {
        const option = document.createElement("option");
        option.value = mistakeType;
        option.textContent = mistakeTypeLabels[mistakeType];
        mistakeTypeFilter.appendChild(option);
    }

    mistakeTypeFilter.value = mistakeTypeLabels[selectedValue] ? selectedValue : "all";
}

function findTopicOption(topicName) {
    return Object.keys(topicColors).find(function (topic) {
        return topic.toLowerCase() === topicName.toLowerCase();
    });
}

function findMistakeTypeOption(mistakeTypeName) {
    return Object.keys(mistakeTypeLabels).find(function (mistakeType) {
        return mistakeTypeLabels[mistakeType].toLowerCase() === mistakeTypeName.toLowerCase();
    });
}

function createMistakeTypeId(mistakeTypeName) {
    const baseId = mistakeTypeName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "custom-type";
    let mistakeTypeId = baseId;
    let number = 2;

    while (mistakeTypeLabels[mistakeTypeId]) {
        mistakeTypeId = baseId + "-" + number;
        number += 1;
    }

    return mistakeTypeId;
}

function getMistakeColor(mistake) {
    if (colorBy === "topic") {
        return topicColors[mistake.topic] || mistake.topicColor || "#e3eeff";
    }

    return mistakeTypeColors[mistake.mistakeType] || "#e3eeff";
}

function getReadableTextColor(backgroundColor) {
    let hexColor = String(backgroundColor || "").replace("#", "");

    if (hexColor.length === 3) {
        hexColor = hexColor.split("").map(function (character) {
            return character + character;
        }).join("");
    }

    if (!/^[0-9a-f]{6}$/i.test(hexColor)) {
        return "#172033";
    }

    const channels = [0, 2, 4].map(function (start) {
        const channel = parseInt(hexColor.slice(start, start + 2), 16) / 255;
        return channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const backgroundLuminance = channels[0] * 0.2126 +
        channels[1] * 0.7152 + channels[2] * 0.0722;
    const darkTextLuminance = 0;
    const darkContrast = (backgroundLuminance + 0.05) /
        (darkTextLuminance + 0.05);
    const lightContrast = 1.05 / (backgroundLuminance + 0.05);

    return darkContrast >= lightContrast ? "#000000" : "#ffffff";
}

function applyCategoryColor(element, backgroundColor) {
    element.style.backgroundColor = backgroundColor;
    element.style.color = getReadableTextColor(backgroundColor);
}

function formatSavedDate(value) {
    if (!value) {
        return "Not recorded";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not recorded";
    }

    return date.toLocaleString([], {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function hasDollarDelimitedMath(value) {
    const text = String(value || "");
    const displayMath = /(^|[^\\])\$\$[\s\S]+?\$\$/;
    const inlineMath = /(^|[^\\])\$(?!\$)(?:\\.|[^$])+\$(?!\$)/;

    return displayMath.test(text) || inlineMath.test(text);
}

function setMathContent(element, value) {
    const text = value || "Not recorded";
    const canRenderMath = Boolean(window.MathJax && hasDollarDelimitedMath(text));

    element.classList.toggle("math-render-target", canRenderMath);
    element.textContent = text;
}

function clearTypesetMath(elements) {
    const mathJax = window.MathJax;

    if (!mathJax || typeof mathJax.typesetClear !== "function") {
        return;
    }

    try {
        mathJax.typesetClear(elements.filter(Boolean));
    } catch (error) {
        console.warn("Could not clear the previous math rendering.", error);
    }
}

function typesetMath(elements) {
    const targets = elements.filter(Boolean);

    if (targets.length === 0) {
        return;
    }

    mathTypesetPromise = mathTypesetPromise.then(function () {
        const mathJax = window.MathJax;

        if (!mathJax) {
            return undefined;
        }

        const startupPromise = mathJax.startup && mathJax.startup.promise
            ? mathJax.startup.promise
            : Promise.resolve();

        return startupPromise.then(function () {
            if (typeof mathJax.typesetPromise !== "function") {
                return undefined;
            }

            return mathJax.typesetPromise(targets);
        });
    }).catch(function (error) {
        console.warn("Could not render the math preview.", error);
    });
}

function renderMathPreview(input, preview) {
    const output = preview.querySelector(".math-preview-output");
    const text = input.value.trim();

    clearTypesetMath([output]);

    if (!hasDollarDelimitedMath(text) || !window.MathJax) {
        output.textContent = "";
        preview.hidden = true;
        return;
    }

    preview.hidden = false;
    setMathContent(output, text);
    typesetMath([output]);
}

function updateMathPreviews() {
    renderMathPreview(problemInput, problemMathPreview);
    renderMathPreview(myAnswerInput, myAnswerMathPreview);
    renderMathPreview(correctSolutionInput, correctSolutionMathPreview);
}

function scheduleMathPreviewUpdate() {
    window.clearTimeout(mathPreviewTimer);
    mathPreviewTimer = window.setTimeout(updateMathPreviews, 140);
}

function createReviewDetail(label, value) {
    const detail = document.createElement("section");
    detail.className = "review-detail";

    const heading = document.createElement("h3");
    heading.textContent = label;

    const content = document.createElement("p");
    setMathContent(content, value);

    detail.appendChild(heading);
    detail.appendChild(content);
    return detail;
}

const mockPracticeQuestionBank = {
    Algebra: [
        {
            prompt: "Solve for $x$: $5(x - 2) = 30$.",
            hint: "Divide both sides by 5 before isolating x.",
            solution: "$x - 2 = 6$, so $x = 8$."
        },
        {
            prompt: "Solve for $x$: $4x + 7 = 31$.",
            hint: "Undo the addition first, then divide.",
            solution: "$4x = 24$, so $x = 6$."
        },
        {
            prompt: "Simplify $3(2x - 5) + 4$.",
            hint: "Distribute 3 to both terms inside the parentheses.",
            solution: "$6x - 15 + 4 = 6x - 11$."
        }
    ],
    Quadratics: [
        {
            prompt: "Solve $x^2 - x - 12 = 0$.",
            hint: "Find two numbers whose product is -12 and whose sum is -1.",
            solution: "$(x - 4)(x + 3) = 0$, so $x = 4$ or $x = -3$."
        },
        {
            prompt: "Find the vertex of $y = x^2 - 6x + 5$.",
            hint: "Use $x = -b/(2a)$ to find the x-coordinate.",
            solution: "The vertex is $(3,-4)$."
        },
        {
            prompt: "Factor $x^2 + 7x + 10$.",
            hint: "Look for two positive numbers with product 10 and sum 7.",
            solution: "$(x + 5)(x + 2)$."
        }
    ],
    Geometry: [
        {
            prompt: "A rectangle is 11 cm long and 6 cm wide. Find its perimeter.",
            hint: "Add the length and width, then multiply by 2.",
            solution: "$2(11 + 6) = 34$ cm."
        },
        {
            prompt: "A triangle has base 14 cm and height 9 cm. Find its area.",
            hint: "Use one-half times base times height.",
            solution: "The area is $63$ square centimeters."
        },
        {
            prompt: "A right triangle has legs of 8 and 15. Find the hypotenuse.",
            hint: "Apply the Pythagorean theorem.",
            solution: "$8^2 + 15^2 = 289$, so the hypotenuse is $17$."
        }
    ],
    Probability: [
        {
            prompt: "A fair die is rolled. What is the probability of rolling more than 4?",
            hint: "Count the favorable results, then divide by all six outcomes.",
            solution: "The favorable results are 5 and 6, so the probability is $2/6 = 1/3$."
        },
        {
            prompt: "A bag contains 4 red and 6 blue marbles. What is the probability of drawing red?",
            hint: "Divide the number of red marbles by the total number of marbles.",
            solution: "$4/10 = 2/5$."
        },
        {
            prompt: "Two fair coins are flipped. What is the probability of getting exactly one head?",
            hint: "List HH, HT, TH, and TT.",
            solution: "HT and TH work, so the probability is $2/4 = 1/2$."
        }
    ],
    Calculus: [
        {
            prompt: "Differentiate $f(x) = 3x^4 - 5x$.",
            hint: "Apply the power rule to each term.",
            solution: "$f'(x) = 12x^3 - 5$."
        },
        {
            prompt: "Evaluate the indefinite integral of $6x^2$.",
            hint: "Increase the exponent by one, then divide by the new exponent.",
            solution: "$2x^3 + C$."
        },
        {
            prompt: "Evaluate the limit of $(x^2 - 16)/(x - 4)$ as $x$ approaches 4.",
            hint: "Factor the difference of squares before substituting.",
            solution: "The expression simplifies to $x + 4$, so the limit is $8$."
        }
    ],
    Statistics: [
        {
            prompt: "Find the mean of $5, 7, 8,$ and $10$.",
            hint: "Add all four values and divide by 4.",
            solution: "$30/4 = 7.5$."
        },
        {
            prompt: "Find the median of $3, 9, 11, 14,$ and $20$.",
            hint: "The values are ordered; choose the middle one.",
            solution: "The median is $11$."
        },
        {
            prompt: "Find the range of $12, 18, 21,$ and $29$.",
            hint: "Subtract the smallest value from the largest.",
            solution: "$29 - 12 = 17$."
        }
    ],
    Trigonometry: [
        {
            prompt: "Solve $\\sin(\\theta) = 1/2$ for $0 \\leq \\theta < 2\\pi$.",
            hint: "Sine is positive in Quadrants I and II.",
            solution: "$\\theta = \\pi/6$ or $\\theta = 5\\pi/6$."
        },
        {
            prompt: "Find the exact value of $\\cos(60^\\circ)$.",
            hint: "Use the special-angle values from the unit circle.",
            solution: "$\\cos(60^\\circ) = 1/2$."
        },
        {
            prompt: "Find the exact value of $\\tan(45^\\circ)$.",
            hint: "At 45 degrees, sine and cosine are equal.",
            solution: "$\\tan(45^\\circ) = 1$."
        }
    ],
    "Systems of Equations": [
        {
            prompt: "Solve the system $x + y = 10$ and $x - y = 2$.",
            hint: "Add the equations to eliminate y.",
            solution: "$x = 6$ and $y = 4$."
        },
        {
            prompt: "Solve the system $2x + y = 11$ and $x - y = 1$.",
            hint: "Add the equations, then substitute.",
            solution: "$x = 4$ and $y = 3$."
        },
        {
            prompt: "Find the intersection of $y = 2x + 1$ and $y = x + 5$.",
            hint: "Set the two expressions for y equal.",
            solution: "$x = 4$ and $y = 9$."
        }
    ]
};

function createPracticeGeneratorPlaceholder(message) {
    const placeholder = document.createElement("div");
    placeholder.className = "practice-generator-placeholder";

    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "✦";

    const text = document.createElement("p");
    text.textContent = message;

    placeholder.appendChild(icon);
    placeholder.appendChild(text);
    return placeholder;
}

function getSelectedPracticeTopic() {
    return practiceTopicSelect.value
        || (activeReviewMistake && activeReviewMistake.topic)
        || "Algebra";
}

function updatePracticeTopicOptions(reviewItems) {
    const selectedValue = practiceTopicSelect.value;
    const currentTopic = activeReviewMistake && activeReviewMistake.topic;
    practiceTopicSelect.textContent = "";

    appendReviewSetOption(
        practiceTopicSelect,
        "",
        currentTopic
            ? "Current card topic (" + currentTopic + ")"
            : "Use the current card’s topic"
    );

    const topics = Array.from(new Set([
        ...Object.keys(mockPracticeQuestionBank),
        ...reviewItems.map(function (item) {
            return item.topic;
        }).filter(Boolean)
    ])).sort(function (first, second) {
        return first.localeCompare(second);
    });

    for (const topic of topics) {
        appendReviewSetOption(practiceTopicSelect, topic, topic);
    }

    const selectionStillExists = Array.from(practiceTopicSelect.options).some(
        function (option) {
            return option.value === selectedValue;
        }
    );
    practiceTopicSelect.value = selectionStillExists ? selectedValue : "";
}

function resetPracticeGenerator() {
    clearTypesetMath([generatedPractice]);
    generatedPractice.textContent = "";
    pendingGeneratedQuestions = [];
    confirmPracticeButton.hidden = true;
    confirmPracticeButton.disabled = false;
    generatePracticeButton.textContent = "";

    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "✦";
    generatePracticeButton.appendChild(icon);
    generatePracticeButton.append(" Generate practice set");

    if (!activeReviewMistake) {
        generatePracticeButton.disabled = true;
        practiceGeneratorStatus.textContent = "Open an unreviewed problem to preview a practice set.";
        generatedPractice.appendChild(createPracticeGeneratorPlaceholder(
            "Generated questions will appear here."
        ));
        return;
    }

    generatePracticeButton.disabled = false;
    const topic = getSelectedPracticeTopic();
    practiceGeneratorStatus.textContent =
        "Ready to build a " + topic + " practice set.";
    generatedPractice.appendChild(createPracticeGeneratorPlaceholder(
        "Choose your options, then generate a personalized set."
    ));
}

function createPracticeQuestion(question, index, difficultyLabel) {
    const card = document.createElement("article");
    card.className = "practice-question-card";

    const heading = document.createElement("div");
    heading.className = "practice-question-heading";

    const questionNumber = document.createElement("span");
    questionNumber.textContent = "Question " + (index + 1);

    const difficulty = document.createElement("span");
    difficulty.className = "practice-difficulty-badge";
    difficulty.textContent = difficultyLabel;

    heading.appendChild(questionNumber);
    heading.appendChild(difficulty);

    const prompt = document.createElement("p");
    prompt.className = "practice-question-prompt";
    setMathContent(prompt, question.prompt);

    const actions = document.createElement("div");
    actions.className = "practice-question-actions";

    const hintButton = document.createElement("button");
    hintButton.type = "button";
    hintButton.textContent = "Show hint";

    const solutionButton = document.createElement("button");
    solutionButton.type = "button";
    solutionButton.textContent = "Reveal answer";

    const hintPanel = document.createElement("div");
    hintPanel.className = "practice-question-reveal";
    hintPanel.hidden = true;

    const hintLabel = document.createElement("strong");
    hintLabel.textContent = "Hint";
    const hint = document.createElement("p");
    setMathContent(hint, question.hint);
    hintPanel.appendChild(hintLabel);
    hintPanel.appendChild(hint);

    const solutionPanel = document.createElement("div");
    solutionPanel.className = "practice-question-reveal practice-question-solution";
    solutionPanel.hidden = true;

    const solutionLabel = document.createElement("strong");
    solutionLabel.textContent = "Answer";
    const solution = document.createElement("p");
    setMathContent(solution, question.solution);
    solutionPanel.appendChild(solutionLabel);
    solutionPanel.appendChild(solution);

    hintButton.addEventListener("click", function () {
        hintPanel.hidden = !hintPanel.hidden;
        hintButton.textContent = hintPanel.hidden ? "Show hint" : "Hide hint";

        if (!hintPanel.hidden) {
            typesetMath(Array.from(hintPanel.querySelectorAll(".math-render-target")));
        }
    });

    solutionButton.addEventListener("click", function () {
        solutionPanel.hidden = !solutionPanel.hidden;
        solutionButton.textContent = solutionPanel.hidden
            ? "Reveal answer"
            : "Hide answer";

        if (!solutionPanel.hidden) {
            typesetMath(Array.from(solutionPanel.querySelectorAll(".math-render-target")));
        }
    });

    actions.appendChild(hintButton);
    actions.appendChild(solutionButton);
    card.appendChild(heading);
    card.appendChild(prompt);
    card.appendChild(actions);
    card.appendChild(hintPanel);
    card.appendChild(solutionPanel);
    return card;
}

function getPracticeLearningProfile() {
    const allReviewItems = getAllReviewItems();
    const topicCounts = {};
    const mistakeTypeCounts = {};

    for (const mistake of mistakes) {
        if (mistake.topic) {
            topicCounts[mistake.topic] = (topicCounts[mistake.topic] || 0) + 1;
        }

        if (mistake.mistakeType) {
            mistakeTypeCounts[mistake.mistakeType] =
                (mistakeTypeCounts[mistake.mistakeType] || 0) + 1;
        }
    }

    return {
        recordedMistakes: mistakes.length,
        generatedPracticeQuestions: generatedPracticeQueue.length,
        reviewedItems: allReviewItems.filter(function (item) {
            return item.reviewed === true;
        }).length,
        outstandingItems: allReviewItems.filter(function (item) {
            return item.reviewed !== true;
        }).length,
        topicCounts,
        mistakeTypeCounts
    };
}

function getRelatedMistakesForPractice(sourceMistake, topic) {
    return mistakes
        .filter(function (mistake) {
            return mistake !== sourceMistake && (
                mistake.topic === topic
                || mistake.mistakeType === sourceMistake.mistakeType
            );
        })
        .slice(-5)
        .map(function (mistake) {
            return {
                problem: mistake.problem,
                attemptedAnswer: mistake.myAnswer,
                correctSolution: mistake.correctSolution,
                reflection: mistake.reflection,
                topic: mistake.topic,
                mistakeType: mistake.mistakeType
            };
        });
}

function buildPracticeGenerationRequest(sourceMistake, topic, difficulty, count) {
    return {
        sourceMistake: {
            problem: sourceMistake.problem,
            attemptedAnswer: sourceMistake.myAnswer,
            correctSolution: sourceMistake.correctSolution,
            reflection: sourceMistake.reflection,
            topic: sourceMistake.topic,
            mistakeType: sourceMistake.mistakeType
        },
        preferences: {
            topic,
            difficulty,
            count
        },
        learningProfile: getPracticeLearningProfile(),
        relatedMistakes: getRelatedMistakesForPractice(sourceMistake, topic)
    };
}

function readPracticeApiError(payload, fallbackMessage) {
    return payload && typeof payload.error === "string"
        ? payload.error
        : fallbackMessage;
}

async function renderPracticeSet() {
    if (!activeReviewMistake) {
        resetPracticeGenerator();
        return;
    }

    const sourceMistake = activeReviewMistake;
    const topic = getSelectedPracticeTopic();
    const questionCount = Number(practiceQuestionCountSelect.value);
    const difficultyLabel =
        practiceDifficultySelect.options[practiceDifficultySelect.selectedIndex].text;
    const difficulty = practiceDifficultySelect.value;

    generatePracticeButton.disabled = true;
    confirmPracticeButton.hidden = true;
    pendingGeneratedQuestions = [];
    generatePracticeButton.textContent = "Creating questions…";
    practiceGeneratorStatus.textContent =
        "Sending the relevant " + topic + " learning context to OpenAI…";

    clearTypesetMath([generatedPractice]);
    generatedPractice.textContent = "";
    generatedPractice.appendChild(createPracticeGeneratorPlaceholder(
        "The AI is building a focused practice set."
    ));

    if (window.location.protocol === "file:") {
        generatePracticeButton.disabled = false;
        generatePracticeButton.textContent = "Try again";
        practiceGeneratorStatus.textContent =
            "Start the local server and open this page through http://localhost:8000.";
        return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(function () {
        controller.abort();
    }, 50000);

    try {
        const response = await fetch("/api/practice-questions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(buildPracticeGenerationRequest(
                sourceMistake,
                topic,
                difficulty,
                questionCount
            )),
            signal: controller.signal
        });
        const payload = await response.json().catch(function () {
            return null;
        });

        if (!response.ok) {
            throw new Error(readPracticeApiError(
                payload,
                "The practice service could not create questions right now."
            ));
        }

        if (activeReviewMistake !== sourceMistake) {
            return;
        }

        if (
            !payload
            || !Array.isArray(payload.questions)
            || payload.questions.length !== questionCount
        ) {
            throw new Error("The practice service returned an incomplete question set.");
        }

        clearTypesetMath([generatedPractice]);
        generatedPractice.textContent = "";
        pendingGeneratedQuestions = payload.questions.map(
            function (question) {
                return {
                    prompt: String(question.prompt || ""),
                    hint: String(question.hint || ""),
                    solution: String(question.solution || "")
                };
            }
        );

        for (const [index, question] of pendingGeneratedQuestions.entries()) {
            generatedPractice.appendChild(
                createPracticeQuestion(question, index, difficultyLabel)
            );
        }

        generatePracticeButton.disabled = false;
        generatePracticeButton.textContent = "Generate another set";
        practiceGeneratorStatus.textContent =
            questionCount + " personalized " + topic
            + " questions are ready. Confirm them to replace this card.";
        confirmPracticeButton.hidden = false;
        typesetMath(Array.from(
            generatedPractice.querySelectorAll(".math-render-target")
        ));
    } catch (error) {
        if (activeReviewMistake !== sourceMistake) {
            return;
        }

        clearTypesetMath([generatedPractice]);
        generatedPractice.textContent = "";
        generatedPractice.appendChild(createPracticeGeneratorPlaceholder(
            "No questions were added. Your current review card is unchanged."
        ));
        generatePracticeButton.disabled = false;
        generatePracticeButton.textContent = "Try again";
        confirmPracticeButton.hidden = true;
        practiceGeneratorStatus.textContent = error.name === "AbortError"
            ? "Question generation timed out. Please try again."
            : error.message;
    } finally {
        window.clearTimeout(timeout);
    }
}

function saveGeneratedPracticeQueue() {
    localStorage.setItem(
        GENERATED_PRACTICE_QUEUE_KEY,
        JSON.stringify(generatedPracticeQueue)
    );
}

function saveReviewItem(item) {
    if (item.isGeneratedPractice === true) {
        saveGeneratedPracticeQueue();
        return;
    }

    localStorage.setItem("mistakes", JSON.stringify(mistakes));
}

function createGeneratedPracticeRecord(
    question,
    sourceMistake,
    difficulty,
    practiceTopic
) {
    const createdAt = new Date().toISOString();

    return {
        problem: question.prompt,
        myAnswer: "Solve this practice question before revealing the answer.",
        correctSolution: question.solution,
        reflection: question.hint,
        hint: question.hint,
        topic: practiceTopic,
        topicColor: topicColors[practiceTopic]
            || sourceMistake.topicColor
            || "#cce0ff",
        mistakeType: sourceMistake.mistakeType || "concept",
        difficulty,
        reviewed: false,
        createdAt,
        reviewedAt: null,
        isGeneratedPractice: true
    };
}

function confirmGeneratedPracticeQuestions() {
    if (!activeReviewMistake || pendingGeneratedQuestions.length === 0) {
        return;
    }

    const sourceMistake = activeReviewMistake;
    const difficulty = practiceDifficultySelect.value;
    const practiceTopic = getSelectedPracticeTopic();
    const newPracticeQuestions = pendingGeneratedQuestions.map(
        function (question) {
            return createGeneratedPracticeRecord(
                question,
                sourceMistake,
                difficulty,
                practiceTopic
            );
        }
    );

    sourceMistake.reviewed = true;
    sourceMistake.reviewedAt = new Date().toISOString();
    saveReviewItem(sourceMistake);
    generatedPracticeQueue.unshift(...newPracticeQuestions);
    saveGeneratedPracticeQueue();

    pendingGeneratedQuestions = [];
    queuedReviewTopicFilter = practiceTopic;
    reviewPosition = 0;
    renderMistakes();
    focusReviewProblem();
}

function appendReviewSetOption(parent, value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    parent.appendChild(option);
}

function updateReviewSetOptions(unreviewedMistakes) {
    const selectedTopic = queuedReviewTopicFilter
        || reviewTopicSelect.value
        || "all";
    const selectedMistakeType = reviewMistakeTypeSelect.value || "all";
    queuedReviewTopicFilter = null;
    reviewTopicSelect.textContent = "";
    reviewMistakeTypeSelect.textContent = "";
    appendReviewSetOption(
        reviewTopicSelect,
        "all",
        "All topics"
    );
    appendReviewSetOption(
        reviewMistakeTypeSelect,
        "all",
        "All mistake types"
    );

    const topics = Array.from(new Set(unreviewedMistakes.map(function (mistake) {
        return mistake.topic;
    }).filter(Boolean))).sort(function (first, second) {
        return first.localeCompare(second);
    });

    for (const topic of topics) {
        const topicCount = unreviewedMistakes.filter(function (mistake) {
            return mistake.topic === topic;
        }).length;
        appendReviewSetOption(
            reviewTopicSelect,
            topic,
            topic + " (" + topicCount + ")"
        );
    }

    const mistakeTypes = Array.from(new Set(unreviewedMistakes.map(function (mistake) {
        return mistake.mistakeType;
    }).filter(Boolean))).sort(function (first, second) {
        const firstLabel = mistakeTypeLabels[first] || first;
        const secondLabel = mistakeTypeLabels[second] || second;
        return firstLabel.localeCompare(secondLabel);
    });

    for (const mistakeType of mistakeTypes) {
        const typeCount = unreviewedMistakes.filter(function (mistake) {
            return mistake.mistakeType === mistakeType;
        }).length;
        appendReviewSetOption(
            reviewMistakeTypeSelect,
            mistakeType,
            (mistakeTypeLabels[mistakeType] || mistakeType)
                + " (" + typeCount + ")"
        );
    }

    const selectedTopicStillExists = Array.from(reviewTopicSelect.options).some(
        function (option) {
            return option.value === selectedTopic;
        }
    );
    const selectedTypeStillExists = Array.from(
        reviewMistakeTypeSelect.options
    ).some(function (option) {
        return option.value === selectedMistakeType;
    });

    reviewTopicSelect.value = selectedTopicStillExists
        ? selectedTopic
        : "all";
    reviewMistakeTypeSelect.value = selectedTypeStillExists
        ? selectedMistakeType
        : "all";
}

function getSelectedReviewMistakes(unreviewedMistakes) {
    const selectedTopic = reviewTopicSelect.value;
    const selectedMistakeType = reviewMistakeTypeSelect.value;

    return unreviewedMistakes.filter(function (mistake) {
        const matchesTopic = selectedTopic === "all"
            || mistake.topic === selectedTopic;
        const matchesMistakeType = selectedMistakeType === "all"
            || mistake.mistakeType === selectedMistakeType;
        return matchesTopic && matchesMistakeType;
    });
}

function getAllReviewItems() {
    return [...generatedPracticeQueue, ...mistakes];
}

function renderReviewPage() {
    const allReviewItems = getAllReviewItems();
    const unreviewedItems = allReviewItems.filter(function (item) {
        return item.reviewed !== true;
    });
    updateReviewSetOptions(unreviewedItems);
    const selectedReviewItems = getSelectedReviewMistakes(unreviewedItems);
    const reviewedCount = allReviewItems.length - unreviewedItems.length;

    reviewRemainingCount.textContent = selectedReviewItems.length;
    reviewCompletedCount.textContent = reviewedCount;
    reviewTotalCount.textContent = allReviewItems.length;
    reviewSetSummary.textContent = selectedReviewItems.length
        + (selectedReviewItems.length === 1 ? " card" : " cards")
        + " selected · "
        + unreviewedItems.length
        + " total need review.";
    reviewNavCount.textContent = unreviewedItems.length > 99
        ? "99+"
        : unreviewedItems.length;
    reviewNavButton.setAttribute(
        "aria-label",
        `Review, ${unreviewedItems.length} remaining`
    );
    clearTypesetMath([reviewWorkspace]);
    reviewWorkspace.textContent = "";
    activeReviewMistake = null;
    resetPracticeGenerator();

    if (allReviewItems.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "review-empty";

        const heading = document.createElement("h2");
        heading.tabIndex = -1;
        heading.textContent = "Nothing to review yet";

        const message = document.createElement("p");
        message.textContent = "Record a problem first, then return here for focused practice.";

        const recordButton = document.createElement("button");
        recordButton.type = "button";
        recordButton.className = "primary-button";
        recordButton.textContent = "Record a problem";
        recordButton.addEventListener("click", function () {
            startNewMistake();
        });

        emptyState.appendChild(heading);
        emptyState.appendChild(message);
        emptyState.appendChild(recordButton);
        reviewWorkspace.appendChild(emptyState);
        return;
    }

    if (unreviewedItems.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "review-empty";

        const heading = document.createElement("h2");
        heading.tabIndex = -1;
        heading.textContent = "You’re all caught up";

        const message = document.createElement("p");
        message.textContent = "Every mistake and practice card has been reviewed.";

        const restartButton = document.createElement("button");
        restartButton.type = "button";
        restartButton.className = "secondary-button";
        restartButton.textContent = "Start a new review cycle";
        restartButton.addEventListener("click", function () {
            const confirmed = window.confirm(
                "Mark every problem as unreviewed and start a new review cycle?"
            );

            if (!confirmed) {
                return;
            }

            for (const item of allReviewItems) {
                item.reviewed = false;
                item.reviewedAt = null;
            }

            reviewPosition = 0;
            localStorage.setItem("mistakes", JSON.stringify(mistakes));
            saveGeneratedPracticeQueue();
            renderMistakes();
            focusReviewProblem();
        });

        emptyState.appendChild(heading);
        emptyState.appendChild(message);
        emptyState.appendChild(restartButton);
        reviewWorkspace.appendChild(emptyState);
        return;
    }

    if (selectedReviewItems.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "review-empty";

        const heading = document.createElement("h2");
        heading.tabIndex = -1;
        heading.textContent = "No cards match this review set";

        const message = document.createElement("p");
        message.textContent =
            "Choose a different topic or mistake type to continue reviewing.";

        const clearFiltersButton = document.createElement("button");
        clearFiltersButton.type = "button";
        clearFiltersButton.className = "secondary-button";
        clearFiltersButton.textContent = "Show all review cards";
        clearFiltersButton.addEventListener("click", function () {
            reviewTopicSelect.value = "all";
            reviewMistakeTypeSelect.value = "all";
            reviewPosition = 0;
            renderReviewPage();
            focusReviewProblem();
        });

        emptyState.appendChild(heading);
        emptyState.appendChild(message);
        emptyState.appendChild(clearFiltersButton);
        reviewWorkspace.appendChild(emptyState);
        return;
    }

    if (reviewPosition >= selectedReviewItems.length) {
        reviewPosition = 0;
    }

    const mistake = selectedReviewItems[reviewPosition];
    activeReviewMistake = mistake;
    updatePracticeTopicOptions(allReviewItems);
    const card = document.createElement("article");
    card.className = "review-card";
    card.style.borderTopColor = getMistakeColor(mistake);

    const meta = document.createElement("div");
    meta.className = "review-meta";

    const topicTag = document.createElement("span");
    topicTag.className = "review-tag";
    topicTag.textContent = mistake.topic || "No topic";
    topicTag.setAttribute("aria-label", `Topic: ${topicTag.textContent}`);

    const typeTag = document.createElement("span");
    typeTag.className = "review-tag";
    typeTag.textContent = mistakeTypeLabels[mistake.mistakeType]
        || mistake.mistakeType
        || "No mistake type";
    typeTag.setAttribute("aria-label", `Mistake type: ${typeTag.textContent}`);

    meta.appendChild(topicTag);
    meta.appendChild(typeTag);

    if (mistake.isGeneratedPractice === true) {
        const practiceTag = document.createElement("span");
        practiceTag.className = "review-tag is-practice";
        practiceTag.textContent = "Generated practice";
        meta.appendChild(practiceTag);
    }

    const cardPosition = document.createElement("span");
    cardPosition.className = "review-card-position";
    cardPosition.textContent = "Card " + (reviewPosition + 1)
        + " of " + selectedReviewItems.length;
    meta.appendChild(cardPosition);

    const problem = document.createElement("h2");
    problem.className = "review-prompt";
    problem.tabIndex = -1;
    setMathContent(problem, mistake.problem);

    const answerPanel = document.createElement("div");
    answerPanel.className = "review-answer-panel";
    answerPanel.hidden = true;
    const solutionDetail = createReviewDetail(
        "Correct solution",
        mistake.correctSolution
    );
    const solutionHeading = solutionDetail.querySelector("h3");
    solutionHeading.tabIndex = -1;
    answerPanel.appendChild(solutionDetail);

    if (mistake.isGeneratedPractice !== true) {
        answerPanel.appendChild(createReviewDetail("What went wrong", mistake.reflection));
    }

    const hintPanel = document.createElement("div");
    hintPanel.className = "review-hint-panel";
    hintPanel.hidden = true;

    if (mistake.isGeneratedPractice === true) {
        hintPanel.appendChild(createReviewDetail("Hint", mistake.hint));
    }

    const actions = document.createElement("div");
    actions.className = "review-actions";

    const revealButton = document.createElement("button");
    revealButton.type = "button";
    revealButton.className = "primary-button";
    revealButton.textContent = "Reveal solution";

    const reviewedButton = document.createElement("button");
    reviewedButton.type = "button";
    reviewedButton.className = "primary-button";
    reviewedButton.textContent = "Mark reviewed";
    reviewedButton.hidden = true;

    const hintButton = document.createElement("button");
    hintButton.type = "button";
    hintButton.className = "secondary-button";
    hintButton.textContent = "Show hint";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "secondary-button review-edit-action";
    editButton.textContent = "Edit entry";

    revealButton.addEventListener("click", function () {
        answerPanel.hidden = false;
        revealButton.hidden = true;
        reviewedButton.hidden = false;
        typesetMath(Array.from(answerPanel.querySelectorAll(".math-render-target")));
        solutionHeading.focus();
    });

    hintButton.addEventListener("click", function () {
        hintPanel.hidden = !hintPanel.hidden;
        hintButton.textContent = hintPanel.hidden ? "Show hint" : "Hide hint";

        if (!hintPanel.hidden) {
            typesetMath(Array.from(hintPanel.querySelectorAll(".math-render-target")));
        }
    });

    reviewedButton.addEventListener("click", function () {
        mistake.reviewed = true;
        mistake.reviewedAt = new Date().toISOString();
        saveReviewItem(mistake);
        renderMistakes();
        focusReviewProblem();
    });

    editButton.addEventListener("click", function () {
        beginEditingMistake(mistake);
    });

    if (mistake.isGeneratedPractice === true) {
        actions.appendChild(hintButton);
    }
    actions.appendChild(revealButton);
    actions.appendChild(reviewedButton);

    if (mistake.isGeneratedPractice !== true) {
        actions.appendChild(editButton);
    }

    card.appendChild(meta);
    card.appendChild(problem);

    if (mistake.isGeneratedPractice !== true) {
        card.appendChild(createReviewDetail(
            "My answer",
            mistake.myAnswer
        ));
    }

    if (mistake.isGeneratedPractice === true) {
        card.appendChild(hintPanel);
    }

    card.appendChild(answerPanel);
    card.appendChild(actions);

    const previousButton = document.createElement("button");
    previousButton.type = "button";
    previousButton.className = "review-nav-arrow review-nav-previous";
    previousButton.setAttribute("aria-label", "Previous review card");
    previousButton.textContent = "‹";
    previousButton.disabled = selectedReviewItems.length === 1;

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "review-nav-arrow review-nav-next";
    nextButton.setAttribute("aria-label", "Next review card");
    nextButton.textContent = "›";
    nextButton.disabled = selectedReviewItems.length === 1;

    previousButton.addEventListener("click", function () {
        reviewPosition = (
            reviewPosition - 1 + selectedReviewItems.length
        ) % selectedReviewItems.length;
        renderReviewPage();
        focusReviewProblem();
    });

    nextButton.addEventListener("click", function () {
        reviewPosition = (reviewPosition + 1) % selectedReviewItems.length;
        renderReviewPage();
        focusReviewProblem();
    });

    const carousel = document.createElement("div");
    carousel.className = "review-carousel";
    carousel.appendChild(previousButton);
    carousel.appendChild(card);
    carousel.appendChild(nextButton);
    reviewWorkspace.appendChild(carousel);
    resetPracticeGenerator();
    typesetMath(Array.from(card.querySelectorAll(".math-render-target")));
}

function updateSettingsPage() {
    const reviewedCount = mistakes.filter(function (mistake) {
        return mistake.reviewed === true;
    }).length;
    const reviewedPracticeCount = generatedPracticeQueue.filter(
        function (question) {
            return question.reviewed === true;
        }
    ).length;
    const problemLabel = mistakes.length === 1 ? "problem" : "problems";

    settingsColorBySelect.value = colorBy;
    settingsSidebarCollapsed.checked = document.body.classList.contains("sidebar-collapsed");
    settingsDataSummary.textContent = mistakes.length === 0
        ? "No problems saved yet."
        : `${mistakes.length} ${problemLabel} saved, ${reviewedCount} reviewed.`;
    settingsExportButton.disabled = mistakes.length === 0;
    settingsResetReviewsButton.disabled = reviewedCount + reviewedPracticeCount === 0;
}

function resetMistakeForm() {
    editingMistake = null;
    form.reset();
    mistakeTypeSelect.value = "";
    recordViewTitle.textContent = "Record a Problem";
    submitMistakeButton.textContent = "Add mistake";
    cancelEditButton.hidden = true;
    updateMathPreviews();
}

function openRecordDialog() {
    if (!recordDialog.open) {
        recordDialogReturnFocus = document.activeElement;
        recordDialogReturnMistake = editingMistake;

        const sourceCard = recordDialogReturnFocus instanceof Element
            ? recordDialogReturnFocus.closest(".mistake-card")
            : null;
        recordDialogReturnCardIndex = sourceCard
            ? getRenderedMistakeCards().indexOf(sourceCard)
            : -1;
        recordDialog.showModal();
    }

    window.requestAnimationFrame(function () {
        problemInput.focus();
    });
}

function closeRecordDialog() {
    if (recordDialog.open) {
        recordDialog.close();
    } else {
        resetMistakeForm();
    }
}

function startNewMistake() {
    resetMistakeForm();
    openRecordDialog();
}

function beginEditingMistake(mistake) {
    editingMistake = mistake;
    problemInput.value = mistake.problem || "";
    myAnswerInput.value = mistake.myAnswer || "";
    topicInput.value = mistake.topic || "";
    topicColorInput.value = topicColors[mistake.topic] || mistake.topicColor || "#cce0ff";
    mistakeTypeSelect.value = mistake.mistakeType || "";
    correctSolutionInput.value = mistake.correctSolution || "";
    reflectionInput.value = mistake.reflection || "";
    recordViewTitle.textContent = "Edit Problem";
    submitMistakeButton.textContent = "Save changes";
    cancelEditButton.hidden = false;
    updateMathPreviews();
    openRecordDialog();
}

function createMistakeCardField(label, value, extraClass) {
    const field = document.createElement("section");
    field.className = "mistake-card-field" + (extraClass ? ` ${extraClass}` : "");

    const fieldLabel = document.createElement("h3");
    fieldLabel.className = "mistake-card-label";
    fieldLabel.textContent = label;

    const fieldContent = document.createElement("p");
    setMathContent(fieldContent, value);

    field.appendChild(fieldLabel);
    field.appendChild(fieldContent);
    return field;
}

function displayMistake(mistake) {
    const item = document.createElement("li");
    item.className = "mistake-card";
    item.mistakeRecord = mistake;
    item.dataset.mistakeType = mistake.mistakeType || "";
    item.style.setProperty("--card-accent", getMistakeColor(mistake));
    item.classList.toggle("reviewed-card", mistake.reviewed === true);

    const header = document.createElement("header");
    header.className = "mistake-card-header";

    const tags = document.createElement("div");
    tags.className = "mistake-card-tags";

    const topicTag = document.createElement("span");
    topicTag.className = "mistake-card-tag";
    topicTag.textContent = mistake.topic || "No topic";
    topicTag.setAttribute("aria-label", `Topic: ${topicTag.textContent}`);
    applyCategoryColor(
        topicTag,
        topicColors[mistake.topic] || mistake.topicColor || "#cce0ff"
    );

    const typeTag = document.createElement("span");
    typeTag.className = "mistake-card-tag";
    typeTag.textContent = mistakeTypeLabels[mistake.mistakeType]
        || mistake.mistakeType
        || "No mistake type";
    typeTag.setAttribute("aria-label", `Mistake type: ${typeTag.textContent}`);
    applyCategoryColor(
        typeTag,
        mistakeTypeColors[mistake.mistakeType] || "#e3eeff"
    );

    const status = document.createElement("span");
    status.className = mistake.reviewed
        ? "mistake-card-status is-reviewed"
        : "mistake-card-status is-pending";
    status.textContent = mistake.reviewed ? "Reviewed" : "Needs review";
    status.setAttribute("aria-label", `Review status: ${status.textContent}`);

    tags.appendChild(topicTag);
    tags.appendChild(typeTag);
    tags.appendChild(status);
    header.appendChild(tags);

    const comparison = document.createElement("div");
    comparison.className = "mistake-card-comparison";
    comparison.appendChild(
        createMistakeCardField(
            "My answer:",
            mistake.myAnswer,
            "mistake-card-answer"
        )
    );
    comparison.appendChild(
        createMistakeCardField(
            "Correct solution",
            mistake.correctSolution,
            "mistake-card-solution"
        )
    );

    const details = document.createElement("details");
    details.className = "mistake-card-details";

    const detailsSummary = document.createElement("summary");
    const detailsLabel = document.createElement("span");
    detailsLabel.className = "mistake-card-details-label";
    detailsLabel.textContent = "Answers and reflection";
    detailsSummary.appendChild(detailsLabel);

    const detailsContent = document.createElement("div");
    detailsContent.className = "mistake-card-details-content";
    detailsContent.appendChild(comparison);
    detailsContent.appendChild(createMistakeCardField(
        "What went wrong:",
        mistake.reflection,
        "mistake-card-reflection"
    ));

    details.appendChild(detailsSummary);
    details.appendChild(detailsContent);

    const dates = document.createElement("div");
    dates.className = "mistake-card-dates";

    const createdDate = document.createElement("span");
    createdDate.textContent = `Recorded ${formatSavedDate(mistake.createdAt)}`;
    dates.appendChild(createdDate);

    if (mistake.reviewedAt) {
        const reviewedDate = document.createElement("span");
        reviewedDate.textContent = `Reviewed ${formatSavedDate(mistake.reviewedAt)}`;
        dates.appendChild(reviewedDate);
    }

    const actions = document.createElement("div");
    actions.className = "mistake-card-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "card-action-secondary card-edit-action";
    editButton.textContent = "Edit";
    actions.appendChild(editButton);

    const reviewButton = document.createElement("button");
    reviewButton.type = "button";
    reviewButton.className = mistake.reviewed
        ? "card-action-secondary card-review-action"
        : "card-action-primary card-review-action";
    reviewButton.textContent = mistake.reviewed ? "Mark unreviewed" : "Mark reviewed";
    actions.appendChild(reviewButton);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "card-action-danger card-delete-action";
    deleteButton.textContent = "Delete";
    actions.appendChild(deleteButton);

    editButton.addEventListener("click", function () {
        beginEditingMistake(mistake);
    });

    deleteButton.addEventListener("click", function () {
        const cardIndex = getRenderedMistakeCards().indexOf(item);
        const confirmed = window.confirm("Delete this mistake? This cannot be undone.");

        if (!confirmed) {
            return;
        }

        const index = mistakes.indexOf(mistake);

        if (index === -1) {
            return;
        }

        mistakes.splice(index, 1);
        localStorage.setItem("mistakes", JSON.stringify(mistakes));
        renderMistakes();
        focusDashboardAfterCardUpdate(
            null,
            cardIndex,
            ".card-review-action"
        );
    });

    reviewButton.addEventListener("click", function () {
        const cardIndex = getRenderedMistakeCards().indexOf(item);
        mistake.reviewed = !mistake.reviewed;
        mistake.reviewedAt = mistake.reviewed ? new Date().toISOString() : null;
        localStorage.setItem("mistakes", JSON.stringify(mistakes));
        renderMistakes();
        focusDashboardAfterCardUpdate(
            mistake,
            cardIndex,
            ".card-review-action"
        );
    });

    item.appendChild(header);
    item.appendChild(createMistakeCardField(
        "Problem:",
        mistake.problem,
        "mistake-card-problem"
    ));
    item.appendChild(details);
    item.appendChild(dates);
    item.appendChild(actions);
    mistakeList.appendChild(item);
}

function normalizeSearchText(value) {
    return String(value || "").normalize("NFKC").toLocaleLowerCase();
}

function createLooseMathSearchText(value) {
    return normalizeSearchText(value)
        .replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, "$1/$2")
        .replace(/\\sqrt\s*\{([^{}]+)\}/g, "sqrt$1")
        .replace(/[$\\{}_^]/g, "")
        .replace(/\s+/g, " ");
}

function mistakeMatchesSearch(mistake, query) {
    const searchableValues = [
        mistake.problem,
        mistake.myAnswer,
        mistake.correctSolution,
        mistake.reflection,
        mistake.topic,
        mistakeTypeLabels[mistake.mistakeType],
        mistake.mistakeType
    ];
    const searchableText = normalizeSearchText(searchableValues.join(" "));
    const looseSearchableText = createLooseMathSearchText(searchableText);
    const searchTerms = normalizeSearchText(query).split(/\s+/).filter(Boolean);

    return searchTerms.every(function (term) {
        const looseTerm = createLooseMathSearchText(term);
        return searchableText.includes(term) || (
            looseTerm && looseSearchableText.includes(looseTerm)
        );
    });
}

function updateSearchResultsStatus(visibleMistakeCount) {
    const typedQuery = problemSearchInput.value.trim();
    clearProblemSearchButton.hidden = !typedQuery;

    if (!activeSearchQuery) {
        searchResultsStatus.hidden = true;
        searchResultsStatus.textContent = "";
        return;
    }

    const problemLabel = visibleMistakeCount === 1 ? "problem" : "problems";
    searchResultsStatus.hidden = false;
    searchResultsStatus.textContent = `${visibleMistakeCount} matching ${problemLabel} for “${activeSearchQuery}”`;
}

function updateResetFiltersButton() {
    resetFiltersButton.disabled = mistakeTypeFilter.value === "all" &&
        topicFilter.value === "all" &&
        reviewStatusFilter.value === "all" &&
        sortOrderSelect.value === "newest";

    toggleDashboardFiltersButton.classList.toggle(
        "has-active-filters",
        !resetFiltersButton.disabled
    );
}

function setDashboardFiltersExpanded(isExpanded) {
    if (isExpanded && !dashboardFilters.open) {
        dashboardFiltersReturnFocus = document.activeElement;
        dashboardFilters.showModal();
        focusOnNextFrame(mistakeTypeFilter);
    } else if (!isExpanded && dashboardFilters.open) {
        dashboardFilters.close();
    }

    toggleDashboardFiltersButton.setAttribute(
        "aria-expanded",
        String(isExpanded)
    );
    toggleDashboardFiltersButton.classList.toggle("is-expanded", isExpanded);
}

function getMistakeCreatedTime(mistake) {
    const createdTime = Date.parse(mistake.createdAt);
    return Number.isNaN(createdTime) ? 0 : createdTime;
}

function getSortedMistakes() {
    return [...mistakes].sort(function (first, second) {
        if (sortOrderSelect.value === "unreviewed") {
            const reviewOrder = Number(first.reviewed === true) -
                Number(second.reviewed === true);

            if (reviewOrder !== 0) {
                return reviewOrder;
            }
        }

        const dateDifference = getMistakeCreatedTime(first) -
            getMistakeCreatedTime(second);

        return sortOrderSelect.value === "oldest"
            ? dateDifference
            : -dateDifference;
    });
}

function renderMistakes() {
    clearTypesetMath([mistakeList]);
    mistakeList.textContent = "";
    let visibleMistakeCount = 0;
    const searchQuery = activeSearchQuery;

    for (const mistake of getSortedMistakes()) {
        if (searchQuery && !mistakeMatchesSearch(mistake, searchQuery)) {
            continue;
        }
        if(
            mistakeTypeFilter.value !== "all" &&
            mistake.mistakeType !== mistakeTypeFilter.value
        ) {
            continue;
        }
        if (topicFilter.value !== "all" && mistake.topic !== topicFilter.value) {
            continue;
        }
        if (reviewStatusFilter.value === "reviewed" && mistake.reviewed !== true) {
            continue;
        }
        if (reviewStatusFilter.value === "unreviewed" && mistake.reviewed === true) {
            continue;
        }
        displayMistake(mistake);
        visibleMistakeCount += 1;
    }

    if (visibleMistakeCount === 0) {
        const emptyState = document.createElement("li");
        emptyState.className = "empty-state";

        const emptyHeading = document.createElement("h2");
        emptyHeading.className = "empty-state-heading";
        emptyHeading.tabIndex = -1;

        const emptyMessage = document.createElement("p");

        if (mistakes.length === 0) {
            emptyHeading.textContent = "No mistakes recorded yet";
            emptyMessage.textContent = "Add your first problem to get started.";
        } else if (searchQuery) {
            emptyHeading.textContent = "No matching problems";
            emptyMessage.textContent = `No problems match “${searchQuery}”.`;
        } else {
            emptyHeading.textContent = "No problems match these filters";
            emptyMessage.textContent = "Change or reset a filter to see more cards.";
        }

        emptyState.appendChild(emptyHeading);
        emptyState.appendChild(emptyMessage);
        mistakeList.appendChild(emptyState);
    } else {
        typesetMath(Array.from(mistakeList.querySelectorAll(".math-render-target")));
    }

    exportCsvButton.disabled = mistakes.length === 0;
    updateResetFiltersButton();
    updateSearchResultsStatus(visibleMistakeCount);
    updateAnalytics();
    renderReviewPage();
    updateSettingsPage();
}

function escapeCsvValue(value) {
    const text = value === undefined || value === null ? "" : String(value);
    return "\"" + text.replace(/\"/g, "\"\"") + "\"";
}

function exportMistakesAsCsv() {
    if (mistakes.length === 0) {
        return;
    }

    const rows = [
        [
            "Problem",
            "My Answer",
            "Topic",
            "Mistake Type",
            "Correct Solution",
            "Reflection",
            "Status",
            "Created At",
            "Reviewed At"
        ]
    ];

    for (const mistake of mistakes) {
        rows.push([
            mistake.problem,
            mistake.myAnswer || "",
            mistake.topic,
            mistakeTypeLabels[mistake.mistakeType] || mistake.mistakeType,
            mistake.correctSolution || "",
            mistake.reflection || "",
            mistake.reviewed ? "Reviewed" : "Unreviewed",
            mistake.createdAt || "",
            mistake.reviewedAt || ""
        ]);
    }

    const csv = "\uFEFF" + rows.map(function (row) {
        return row.map(escapeCsvValue).join(",");
    }).join("\r\n");
    const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(file);
    const downloadLink = document.createElement("a");

    downloadLink.href = downloadUrl;
    downloadLink.download = "math-mistakes.csv";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

    setTimeout(function () {
        URL.revokeObjectURL(downloadUrl);
    }, 0);
}

function renderTopicColorSettings() {
    topicColorSettings.textContent = "";
    const topics = Object.keys(topicColors).sort();

    if (topics.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No topics saved yet.";
        topicColorSettings.appendChild(message);
        return;
    }

    for (const topic of topics) {
        const setting = document.createElement("div");
        setting.className = "color-setting";

        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.className = "option-name";
        nameInput.value = topic;
        nameInput.setAttribute("aria-label", "Topic name");
        nameInput.addEventListener("input", function () {
            nameInput.setCustomValidity("");
        });
        nameInput.addEventListener("change", function () {
            const newTopic = nameInput.value.trim();
            const existingTopic = findTopicOption(newTopic);

            if (!newTopic) {
                nameInput.value = topic;
                return;
            }

            if (existingTopic && existingTopic !== topic) {
                nameInput.setCustomValidity("That topic already exists.");
                nameInput.reportValidity();
                return;
            }

            if (newTopic !== topic) {
                topicColors[newTopic] = topicColors[topic];
                delete topicColors[topic];

                if (topicInput.value.trim() === topic) {
                    topicInput.value = newTopic;
                }

                for (const mistake of mistakes) {
                    if (mistake.topic === topic) {
                        mistake.topic = newTopic;
                    }
                }

                localStorage.setItem("topicColors", JSON.stringify(topicColors));
                localStorage.setItem("mistakes", JSON.stringify(mistakes));
                renderTopicOptions();
                renderTopicColorSettings();
                renderMistakes();
            }
        });

        const colorInput = document.createElement("input");
        colorInput.type = "color";
        colorInput.value = topicColors[topic];
        colorInput.setAttribute("aria-label", topic + " color");
        colorInput.addEventListener("input", function () {
            topicColors[topic] = colorInput.value;
            localStorage.setItem("topicColors", JSON.stringify(topicColors));

            if (topicInput.value.trim() === topic) {
                topicColorInput.value = colorInput.value;
            }

            renderMistakes();
        });

        setting.appendChild(nameInput);
        setting.appendChild(colorInput);
        topicColorSettings.appendChild(setting);
    }
}

function renderMistakeTypeColorSettings() {
    mistakeTypeColorSettings.textContent = "";
    const mistakeTypes = Object.keys(mistakeTypeLabels).sort(function (first, second) {
        return mistakeTypeLabels[first].localeCompare(mistakeTypeLabels[second]);
    });

    for (const mistakeType of mistakeTypes) {
        const setting = document.createElement("div");
        setting.className = "color-setting";

        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.className = "option-name";
        nameInput.value = mistakeTypeLabels[mistakeType];
        nameInput.setAttribute("aria-label", "Mistake type name");
        nameInput.addEventListener("input", function () {
            nameInput.setCustomValidity("");
        });
        nameInput.addEventListener("change", function () {
            const newName = nameInput.value.trim();
            const existingMistakeType = findMistakeTypeOption(newName);

            if (!newName) {
                nameInput.value = mistakeTypeLabels[mistakeType];
                return;
            }

            if (existingMistakeType && existingMistakeType !== mistakeType) {
                nameInput.setCustomValidity("That mistake type already exists.");
                nameInput.reportValidity();
                return;
            }

            mistakeTypeLabels[mistakeType] = newName;
            localStorage.setItem("mistakeTypeLabels", JSON.stringify(mistakeTypeLabels));
            renderMistakeTypeOptions();
            renderMistakeTypeFilterOptions();
            renderMistakeTypeColorSettings();
            renderMistakes();
        });

        const colorInput = document.createElement("input");
        colorInput.type = "color";
        colorInput.value = mistakeTypeColors[mistakeType] || "#e3eeff";
        colorInput.setAttribute("aria-label", mistakeTypeLabels[mistakeType] + " color");
        colorInput.addEventListener("input", function () {
            mistakeTypeColors[mistakeType] = colorInput.value;
            localStorage.setItem("mistakeTypeColors", JSON.stringify(mistakeTypeColors));
            renderMistakes();
        });

        setting.appendChild(nameInput);
        setting.appendChild(colorInput);
        mistakeTypeColorSettings.appendChild(setting);
    }
}

function updateColorFilter() {
    colorBySelect.value = colorBy;
    settingsColorBySelect.value = colorBy;
    colorByLabel.textContent = colorBy === "topic" ? "Topic" : "Mistake type";
    topicColorPanel.hidden = colorBy !== "topic";
    mistakeTypeColorPanel.hidden = colorBy !== "mistakeType";
}

function saveColorPreference(value) {
    colorBy = value === "topic" ? "topic" : "mistakeType";
    localStorage.setItem("colorBy", colorBy);
    renderMistakes();
    updateColorFilter();
}

renderTopicOptions();
renderMistakeTypeOptions();
renderMistakeTypeFilterOptions();
renderTopicColorSettings();
renderMistakeTypeColorSettings();
renderMistakes();
updateColorFilter();
updateMathPreviews();

for (const mathInput of [problemInput, myAnswerInput, correctSolutionInput]) {
    mathInput.addEventListener("input", scheduleMathPreviewUpdate);
}

topicInput.addEventListener("input", function () {
    topicInput.setCustomValidity("");
    const existingTopic = findTopicOption(topicInput.value.trim());
    const savedColor = existingTopic ? topicColors[existingTopic] : null;

    if (savedColor) {
        topicColorInput.value = savedColor;
    }
});

newTopicNameInput.addEventListener("input", function () {
    newTopicNameInput.setCustomValidity("");
});

newMistakeTypeNameInput.addEventListener("input", function () {
    newMistakeTypeNameInput.setCustomValidity("");
});

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const problem = problemInput.value.trim();
    const myAnswer = myAnswerInput.value.trim();
    const topic = topicInput.value.trim();
    const mistakeType = mistakeTypeSelect.value;
    const topicColor = topicColorInput.value;
    const correctSolution = correctSolutionInput.value.trim();
    const reflection = reflectionInput.value.trim();

    if (!topic) {
        topicInput.setCustomValidity("Enter or choose a topic.");
        topicInput.reportValidity();
        return;
    }

    const existingTopic = findTopicOption(topic);
    const savedTopic = existingTopic || topic;
    topicColors[savedTopic] = topicColor;
    localStorage.setItem("topicColors", JSON.stringify(topicColors));

    const mistakeData = {
        problem,
        myAnswer,
        topic: savedTopic,
        topicColor,
        mistakeType,
        correctSolution,
        reflection
    };

    const wasEditing = editingMistake !== null;

    if (wasEditing) {
        Object.assign(editingMistake, mistakeData);
    } else {
        const loggedAt = new Date().toISOString();

        mistakes.push({
            ...mistakeData,
            reviewed: false,
            createdAt: loggedAt,
            reviewedAt: null
        });

        loggingHistory.push(loggedAt);
        localStorage.setItem(
            "loggingHistory",
            JSON.stringify(loggingHistory)
        );
    }

    localStorage.setItem("mistakes", JSON.stringify(mistakes));
    renderTopicOptions();
    renderTopicColorSettings();
    renderMistakes();
    closeRecordDialog();
});

cancelEditButton.addEventListener("click", function () {
    closeRecordDialog();
});

openRecordDialogButton.addEventListener("click", startNewMistake);
closeRecordDialogButton.addEventListener("click", closeRecordDialog);

recordDialog.addEventListener("close", function () {
    resetMistakeForm();
    restoreRecordDialogFocus();
});

recordDialog.addEventListener("click", function (event) {
    const bounds = recordDialog.getBoundingClientRect();
    const clickedBackdrop =
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom;

    if (clickedBackdrop) {
        closeRecordDialog();
    }
});

addTopicOptionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const topicName = newTopicNameInput.value.trim();

    if (!topicName) {
        newTopicNameInput.setCustomValidity("Enter a topic name.");
        newTopicNameInput.reportValidity();
        return;
    }

    newTopicNameInput.setCustomValidity("");
    const existingTopic = findTopicOption(topicName);
    const savedTopic = existingTopic || topicName;

    topicColors[savedTopic] = newTopicColorInput.value;
    localStorage.setItem("topicColors", JSON.stringify(topicColors));

    if (topicInput.value.trim() === savedTopic) {
        topicColorInput.value = newTopicColorInput.value;
    }

    renderTopicOptions();
    renderTopicColorSettings();
    renderMistakes();
    addTopicOptionForm.reset();
});

addMistakeTypeOptionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const mistakeTypeName = newMistakeTypeNameInput.value.trim();

    if (!mistakeTypeName) {
        newMistakeTypeNameInput.setCustomValidity("Enter a mistake type name.");
        newMistakeTypeNameInput.reportValidity();
        return;
    }

    newMistakeTypeNameInput.setCustomValidity("");
    const existingMistakeType = findMistakeTypeOption(mistakeTypeName);
    const mistakeType = existingMistakeType || createMistakeTypeId(mistakeTypeName);

    mistakeTypeLabels[mistakeType] = mistakeTypeName;
    mistakeTypeColors[mistakeType] = newMistakeTypeColorInput.value;
    localStorage.setItem("mistakeTypeLabels", JSON.stringify(mistakeTypeLabels));
    localStorage.setItem("mistakeTypeColors", JSON.stringify(mistakeTypeColors));
    renderMistakeTypeOptions();
    renderMistakeTypeFilterOptions();
    renderMistakeTypeColorSettings();
    renderMistakes();
    addMistakeTypeOptionForm.reset();
});

colorBySelect.addEventListener("change", function () {
    saveColorPreference(colorBySelect.value);
});

settingsColorBySelect.addEventListener("change", function () {
    saveColorPreference(settingsColorBySelect.value);
});

colorFilterButton.addEventListener("click", function () {
    if (!colorFilterDialog.open) {
        colorDialogReturnFocus = document.activeElement;
        colorFilterDialog.showModal();
    }
});

closeColorFilterButton.addEventListener("click", function () {
    colorFilterDialog.close();
});

closeColorFilterDoneButton.addEventListener("click", function () {
    colorFilterDialog.close();
});

colorFilterDialog.addEventListener("close", function () {
    const preferredTarget = colorDialogReturnFocus;
    colorDialogReturnFocus = null;

    focusOnNextFrame(function () {
        return canReceiveFocus(preferredTarget)
            ? preferredTarget
            : colorFilterButton;
    });
});

colorFilterDialog.addEventListener("click", function (event) {
    const bounds = colorFilterDialog.getBoundingClientRect();
    const clickedBackdrop =
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom;

    if (clickedBackdrop) {
        colorFilterDialog.close();
    }
});

exportCsvButton.addEventListener("click", exportMistakesAsCsv);
settingsExportButton.addEventListener("click", exportMistakesAsCsv);

settingsResetReviewsButton.addEventListener("click", function () {
    const reviewedMistakes = mistakes.filter(function (mistake) {
        return mistake.reviewed === true;
    });
    const reviewedPracticeQuestions = generatedPracticeQueue.filter(
        function (question) {
            return question.reviewed === true;
        }
    );

    if (reviewedMistakes.length === 0 && reviewedPracticeQuestions.length === 0) {
        return;
    }

    const confirmed = window.confirm(
        "Reset review progress and mark every problem as unreviewed?"
    );

    if (!confirmed) {
        return;
    }

    for (const mistake of reviewedMistakes) {
        mistake.reviewed = false;
        mistake.reviewedAt = null;
    }

    for (const question of reviewedPracticeQuestions) {
        question.reviewed = false;
        question.reviewedAt = null;
    }

    reviewPosition = 0;
    localStorage.setItem("mistakes", JSON.stringify(mistakes));
    saveGeneratedPracticeQueue();
    renderMistakes();
});

const navigationButtons = document.querySelectorAll("#sidebar [data-view]");
const views = document.querySelectorAll("main > section");

function showView(targetId) {
    const targetView = document.getElementById(targetId);

    if (!targetView) {
        return;
    }

    for (const view of views) {
        view.hidden = true;
    }

    targetView.hidden = false;

    for (const navButton of navigationButtons) {
        const isCurrent = navButton.dataset.view === targetId;
        navButton.classList.toggle("is-active", isCurrent);

        if (isCurrent) {
            navButton.setAttribute("aria-current", "page");
        } else {
            navButton.removeAttribute("aria-current");
        }
    }

}

for (const button of navigationButtons) {
    button.addEventListener("click", function () {
        showView(button.dataset.view);
    });
}

sidebarToggle.addEventListener("click", function () {
    const isCollapsed = !document.body.classList.contains("sidebar-collapsed");
    setSidebarCollapsed(isCollapsed);
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isCollapsed));
});

settingsSidebarCollapsed.addEventListener("change", function () {
    const isCollapsed = settingsSidebarCollapsed.checked;
    setSidebarCollapsed(isCollapsed);
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isCollapsed));
});

startReviewButton.addEventListener("click", function () {
    showView("review-view");
});

generatePracticeButton.addEventListener("click", renderPracticeSet);
confirmPracticeButton.addEventListener(
    "click",
    confirmGeneratedPracticeQuestions
);

function handleReviewSetFilterChange() {
    reviewPosition = 0;
    renderReviewPage();
    focusReviewProblem();
}

reviewTopicSelect.addEventListener("change", handleReviewSetFilterChange);
reviewMistakeTypeSelect.addEventListener(
    "change",
    handleReviewSetFilterChange
);
practiceTopicSelect.addEventListener("change", resetPracticeGenerator);

viewTypeSelect.addEventListener("change", renderActivityGrid);

function getAnalyticsChartScale(largestCount) {
    const roughStep = largestCount / 4;
    const magnitude = 10 ** Math.floor(Math.log10(roughStep));
    const normalizedStep = roughStep / magnitude;
    let niceStep = 10;

    if (normalizedStep <= 1) {
        niceStep = 1;
    } else if (normalizedStep <= 2) {
        niceStep = 2;
    } else if (normalizedStep <= 5) {
        niceStep = 5;
    }

    const step = Math.max(1, niceStep * magnitude);
    const maximum = Math.ceil(largestCount / step) * step;
    const ticks = [];

    for (let value = maximum; value >= 0; value -= step) {
        ticks.push(value);
    }

    return { maximum, ticks };
}

function getLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getStartOfWeek(date) {
    const weekStart = new Date(date);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    return weekStart;
}

function renderActivityGrid() {
    activityGrid.textContent = "";

    const isWeeklyView = viewTypeSelect.value === "weekly-view";
    const periodCount = isWeeklyView ? 12 : 14;
    const activityCounts = Object.create(null);
    let totalLogged = 0;

    for (const loggedAt of loggingHistory) {
        const createdDate = new Date(loggedAt);

        if (Number.isNaN(createdDate.getTime())) {
            continue;
        }

        const periodDate = isWeeklyView
            ? getStartOfWeek(createdDate)
            : createdDate;
        const dateKey = getLocalDateKey(periodDate);
        activityCounts[dateKey] = (activityCounts[dateKey] || 0) + 1;
    }

    const currentPeriod = new Date();
    currentPeriod.setHours(0, 0, 0, 0);

    if (isWeeklyView) {
        currentPeriod.setDate(currentPeriod.getDate() - currentPeriod.getDay());
    }

    let visibleMistakeCount = 0;
    let activePeriodCount = 0;

    for (let periodsAgo = periodCount - 1; periodsAgo >= 0; periodsAgo -= 1) {
        const periodDate = new Date(currentPeriod);

        if (isWeeklyView) {
            periodDate.setDate(currentPeriod.getDate() - periodsAgo * 7);
        } else {
            periodDate.setDate(currentPeriod.getDate() - periodsAgo);
        }

        const dateKey = getLocalDateKey(periodDate);
        const count = activityCounts[dateKey] || 0;
        visibleMistakeCount += count;

        if (count > 0) {
            activePeriodCount += 1;
        }

        const column = document.createElement("div");
        column.className = "activity-column";
        column.setAttribute(
            "aria-label",
            `${count} ${count === 1 ? "mistake" : "mistakes"} logged ${isWeeklyView ? "in the week of" : "on"} ${periodDate.toLocaleDateString()}`
        );

        for (let index = 0; index < count; index += 1) {
            const box = document.createElement("div");
            box.className = "activity-box";
            box.setAttribute("aria-hidden", "true");
            column.appendChild(box);
        }

        const dateLabel = document.createElement("p");
        dateLabel.className = "activity-date";
        dateLabel.textContent = periodDate.toLocaleDateString([], {
            month: "short",
            day: "numeric"
        });
        column.appendChild(dateLabel);
        activityGrid.appendChild(column);
    }

    const periodLabel = isWeeklyView ? "weeks" : "days";
    activitySummary.textContent = `${visibleMistakeCount} ${visibleMistakeCount === 1 ? "mistake" : "mistakes"} logged across ${activePeriodCount} of the last ${periodCount} ${periodLabel}.`;

    if (isWeeklyView) {
        document.getElementById("activity-summary").textContent =
        visibleMistakeCount + " problems recorded over the last 12 weeks.";
    } else {
        document.getElementById("activity-summary").textContent =
        visibleMistakeCount + " problems recorded over the last 14 days.";
    }
}

function updateAnalytics() {
    const typeCounts = Object.create(null);
    const topicCounts = Object.create(null);

    const unreviewedTopicCounts = Object.create(null);

    let latestEntryDate = null;

    for (const item of mistakes){
        typeCounts[item.mistakeType] = (typeCounts[item.mistakeType] || 0) + 1;
        topicCounts[item.topic] = (topicCounts[item.topic] || 0) + 1;
        if (!item.reviewed) {
            unreviewedTopicCounts[item.topic] = (unreviewedTopicCounts[item.topic] || 0) + 1;
        }

        if (
            latestEntryDate === null ||
            new Date(item.createdAt) > new Date(latestEntryDate)
        ) {
            latestEntryDate = item.createdAt;
        }
    }

    let frequentMistakeType = "";
    let highestTypeCount = 0;

    for (const [mistakeType, count] of Object.entries(typeCounts))  {
        if (count > highestTypeCount) {
            highestTypeCount = count;
            frequentMistakeType = mistakeType;
        }

    }

    if (mistakes.length === 0) {
        document.getElementById("frequent-mistakes").textContent = "No mistakes recorded yet";
    }
    else {
    document.getElementById("frequent-mistakes").textContent =
        "Most Frequent mistake type: " + mistakeTypeLabels[frequentMistakeType];
    }



    const container = document.getElementById("topic-bars");
    const yAxis = document.getElementById("topic-y-axis");
    container.textContent = "";
    yAxis.textContent = "";
    document.getElementById("total-mistakes").textContent = mistakes.length;

    const largestCount = Math.max(...Object.values(topicCounts), 1);
    const chartScale = getAnalyticsChartScale(largestCount);

    for (const tick of chartScale.ticks) {
        const tickElement = document.createElement("span");
        tickElement.textContent = tick;
        yAxis.appendChild(tickElement);
    }

    container.style.setProperty(
        "--chart-grid-size",
        `${100 / (chartScale.ticks.length - 1)}%`
    );

    let suggestedTopic = "";
    let highestCount = 0;

    for (const [topic, count] of Object.entries(topicCounts)) {
        const topicElement = document.createElement("p");
        topicElement.textContent = `${topic}: ${count}`;

        if (count > highestCount) {
            highestCount = count;
            suggestedTopic = topic;
        }
        const barHeight = (count / chartScale.maximum) * 100;
        const barElement = document.createElement("div");
        barElement.className = "bar";
        barElement.style.height = `${barHeight}%`;
        barElement.style.backgroundColor = topicColors[topic] || "#719bd6";

        const trackElement = document.createElement("div");
        trackElement.className = "bar-track";
        trackElement.appendChild(barElement);

        const columnElement = document.createElement("div");
        columnElement.className ="bar-column";
        columnElement.appendChild(topicElement);
        columnElement.appendChild(trackElement);
        container.appendChild(columnElement);
    }

    if (mistakes.length === 0) {
        document.getElementById("review-suggestion").textContent = "You have no mistakes recorded yet. Start by adding some mistakes to see analytics.";
    } else {
        document.getElementById("review-suggestion").textContent = `Suggested topic: ${suggestedTopic} (Count: ${highestCount})`;
    }

    const typeContainer = document.getElementById("type-breakdown");
    typeContainer.textContent = "";

    let cumulativePercentage = 0;
    const slices = [];

    for (const [mistakeType, count] of Object.entries(typeCounts)) {
        const typeElement = document.createElement("p");

        const percentage = (count / mistakes.length) * 100;
        const start = cumulativePercentage;
        const end = cumulativePercentage + percentage;
        cumulativePercentage = end;

        const color = mistakeTypeColors[mistakeType] || "#cccccc";
        slices.push(`${color} ${start}% ${end}%`);
        typeElement.className = "type-legend-item";
        typeElement.style.setProperty("--legend-color", color);
        typeElement.textContent = `${mistakeTypeLabels[mistakeType] || mistakeType}: ${count} (${percentage.toFixed(1)}%)`;
        typeContainer.appendChild(typeElement);

    }

    const pieElement = document.getElementById("type-pie");

    if (mistakes.length === 0) {
        pieElement.style.background = "conic-gradient(#cccccc 0% 100%)";
        typeContainer.textContent = "Record a mistake to see your breakdown of mistake types and topics.";
    } else {
        pieElement.style.background = `conic-gradient(${slices.join(", ")})`;
    }

    let reviewedCount = 0;
    for (const mistake of mistakes) {
        if (mistake.reviewed === true) {
            reviewedCount += 1;
        }
    }
    document.getElementById("review-progress").textContent = `Reviewed: ${reviewedCount}/${mistakes.length}`;

    document.getElementById("last-entry-date").textContent =
        "Last entry: " + formatSavedDate(latestEntryDate);

    renderActivityGrid();

}

toggleDashboardFiltersButton.addEventListener("click", function () {
    setDashboardFiltersExpanded(!dashboardFilters.open);
});

closeDashboardFiltersButton.addEventListener("click", function () {
    setDashboardFiltersExpanded(false);
});

closeDashboardFiltersDoneButton.addEventListener("click", function () {
    setDashboardFiltersExpanded(false);
});

dashboardFilters.addEventListener("close", function () {
    const preferredTarget = dashboardFiltersReturnFocus;
    dashboardFiltersReturnFocus = null;
    toggleDashboardFiltersButton.setAttribute("aria-expanded", "false");
    toggleDashboardFiltersButton.classList.remove("is-expanded");

    focusOnNextFrame(function () {
        return canReceiveFocus(preferredTarget)
            ? preferredTarget
            : toggleDashboardFiltersButton;
    });
});

dashboardFilters.addEventListener("click", function (event) {
    const bounds = dashboardFilters.getBoundingClientRect();
    const clickedBackdrop =
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom;

    if (clickedBackdrop) {
        setDashboardFiltersExpanded(false);
    }
});

reviewStatusFilter.addEventListener("change", function () {
    renderMistakes();
});

mistakeTypeFilter.addEventListener("change", function () {
    renderMistakes();
});

topicFilter.addEventListener("change", function () {
    renderMistakes();
});

sortOrderSelect.addEventListener("change", function () {
    renderMistakes();
});

resetFiltersButton.addEventListener("click", function () {
    mistakeTypeFilter.value = "all";
    topicFilter.value = "all";
    reviewStatusFilter.value = "all";
    sortOrderSelect.value = "newest";
    renderMistakes();
});

problemSearchInput.addEventListener("input", function () {
    const typedQuery = problemSearchInput.value.trim();
    clearProblemSearchButton.hidden = !typedQuery;

    if (!typedQuery && activeSearchQuery) {
        activeSearchQuery = "";
        renderMistakes();
    }
});

problemSearchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    activeSearchQuery = problemSearchInput.value.trim();
    renderMistakes();
    mistakeList.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        block: "start"
    });
});

clearProblemSearchButton.addEventListener("click", function () {
    problemSearchInput.value = "";
    activeSearchQuery = "";
    renderMistakes();
    problemSearchInput.focus();
});
