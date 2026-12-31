/* =================================
   JAN'45 FALLING SPARKLES
================================= */

const sparkleContainer =
    document.getElementById("sparkles");

const sparkleEmojis = [
    "✨", "🌟", "💖", "💗",
    "💫", "⭐", "💕", "💜",
    "🩷", "💙", "💛"
];

function createSparkle() {

    if (!sparkleContainer) return;

    const sparkle = document.createElement("span");

    sparkle.classList.add("sparkle");

    sparkle.innerText =
        sparkleEmojis[
            Math.floor(
                Math.random() * sparkleEmojis.length
            )
        ];

    sparkle.style.left =
        Math.random() * 100 + "%";

    const size = Math.random() * 20 + 15;

    sparkle.style.fontSize = size + "px";

    const duration = Math.random() * 4 + 4;

    sparkle.style.animationDuration =
        duration + "s";

    sparkleContainer.appendChild(sparkle);

    setTimeout(() => {
        sparkle.remove();
    }, duration * 1000);
}

const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

if (!motionPreference.matches) {

    setInterval(() => {
        createSparkle();
    }, 250);

}


/* =================================
   HOME PAGE BUTTON
================================= */

const createBtn =
    document.getElementById("createBtn");

if (createBtn) {

    createBtn.addEventListener("click", () => {

        window.location.href = "create.html";

    });

}


/* =================================
   BACKEND API CONNECTION
================================= */

const API_URL =
    "https://jan45-backend.onrender.com/api/quizzes";

let questions = [];

const addQuestionBtn =
    document.getElementById("addQuestion");

const finishQuizBtn =
    document.getElementById("finishQuiz");


/* =================================
   ADD QUESTION
================================= */

if (addQuestionBtn) {

    addQuestionBtn.addEventListener("click", () => {

        const creatorName =
            document.getElementById("creatorName").value.trim();

        const question =
            document.getElementById("question").value.trim();

        const option1 =
            document.getElementById("option1").value.trim();

        const option2 =
            document.getElementById("option2").value.trim();

        const option3 =
            document.getElementById("option3").value.trim();

        const option4 =
            document.getElementById("option4").value.trim();

        const correctAnswer =
            document.getElementById("correctAnswer").value;

        const options = [
            option1,
            option2,
            option3,
            option4
        ];

        if (!creatorName || !question ||
            !option1 || !option2 ||
            !option3 || !option4 ||
            correctAnswer === "") {

            alert("Please fill all the details! 💖");
            return;
        }

        if (questions.length > 0 &&
            creatorName !== questions[0].creatorName) {

            alert("Please use the same creator name for all questions.");
            return;
        }

        questions.push({
            creatorName: creatorName,
            question: question,
            options: options,
            correctAnswer: Number(correctAnswer)
        });

        updateQuestionList();

        document.getElementById("question").value = "";
        document.getElementById("option1").value = "";
        document.getElementById("option2").value = "";
        document.getElementById("option3").value = "";
        document.getElementById("option4").value = "";
        document.getElementById("correctAnswer").value = "";

        alert("Question added successfully! 🥰");

    });

}


/* =================================
   DISPLAY QUESTIONS
================================= */

function updateQuestionList() {

    const questionList =
        document.getElementById("questionList");

    const counter =
        document.getElementById("counter");

    if (!questionList || !counter) return;

    questionList.innerHTML = "";

    counter.innerText =
        "Total Questions: " + questions.length;

    questions.forEach((item, index) => {

        const div = document.createElement("div");

        div.className = "question-item";

        const heading = document.createElement("p");

        heading.textContent =
            (index + 1) + ". " + item.question;

        div.appendChild(heading);

        const deleteBtn =
            document.createElement("button");

        deleteBtn.textContent = "Delete Question ❌";

        deleteBtn.addEventListener("click", () => {

            questions.splice(index, 1);

            updateQuestionList();

        });

        div.appendChild(deleteBtn);

        questionList.appendChild(div);

    });

}


/* =================================
   SAVE QUIZ IN POSTGRESQL
================================= */

if (finishQuizBtn) {

    finishQuizBtn.addEventListener(
        "click",
        async () => {

            if (questions.length === 0) {

                alert("Please add at least one question! 💖");
                return;

            }

            const quizData = {
                creatorName: questions[0].creatorName,
                questions: JSON.stringify(questions)
            };

            finishQuizBtn.disabled = true;

            try {

                const response = await fetch(
                    API_URL,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify(quizData)
                    }
                );

                if (!response.ok) {

                    throw new Error(
                        "Unable to save quiz"
                    );

                }

                const savedQuiz =
                    await response.json();

               const quizLink = window.location.origin + "/quiz.html?id=" + savedQuiz.id;

const copyLink = confirm(
    "Your quiz has been saved successfully! 🎉💖\n\n" +
    "Your Quiz ID: " + savedQuiz.id +
    "\n\nYour Quiz Link:\n" + quizLink +
    "\n\nClick OK to copy your quiz link!"
);

if (copyLink) {
    try {
        await navigator.clipboard.writeText(quizLink);
        alert("Quiz link copied successfully! 📋💖");
    } catch (error) {
        prompt("Copy your quiz link:", quizLink);
    }
}
                console.log(
                    "Quiz saved in database:",
                    savedQuiz
                );

            } catch (error) {

                console.error(error);

                alert(
                    "Quiz could not be saved! 😢\n\n" +
                    "Please check whether your Spring Boot backend is running."
                );

            } finally {

                finishQuizBtn.disabled = false;

            }

        }
    );

}