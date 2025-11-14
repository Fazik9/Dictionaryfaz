const form = document.getElementById("lookup-form");
const input = document.getElementById("word-input");
const statusMessage = document.getElementById("status-message");
const resultsContainer = document.getElementById("results");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const word = input.value.trim();

  if (!word) {
    statusMessage.textContent = "Please enter a word to search.";
    resultsContainer.innerHTML = "";
    return;
  }

  statusMessage.textContent = "Searching...";
  resultsContainer.innerHTML = "";

  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
        word
      )}`
    );

    if (!response.ok) {
      throw new Error("No definitions found.");
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("No data received for this word.");
    }

    renderResults(data[0]);
    statusMessage.textContent = "";
  } catch (err) {
    console.error(err);
    statusMessage.textContent =
      "Sorry, could not find that word. Try a different one or check your spelling.";
    resultsContainer.innerHTML = "";
  }
});

function renderResults(entry) {
  resultsContainer.innerHTML = "";

  const word = entry.word || "";
  const phonetics = entry.phonetics || [];
  const meanings = entry.meanings || [];

  const phoneticText =
    phonetics.find((p) => p.text)?.text || phonetics[0]?.text || "";

  const headerDiv = document.createElement("div");
  headerDiv.className = "word-header";

  const wordHeading = document.createElement("h2");
  wordHeading.className = "word-text";
  wordHeading.textContent = word;

  headerDiv.appendChild(wordHeading);

  if (phoneticText) {
    const phoneticSpan = document.createElement("span");
    phoneticSpan.className = "phonetic-text";
    phoneticSpan.textContent = phoneticText;
    headerDiv.appendChild(phoneticSpan);
  }

  resultsContainer.appendChild(headerDiv);

  meanings.forEach((meaning) => {
    const meaningDiv = document.createElement("div");
    meaningDiv.className = "meaning";

    const pos = document.createElement("div");
    pos.className = "part-of-speech";
    pos.textContent = meaning.partOfSpeech || "Meaning";
    meaningDiv.appendChild(pos);

    const list = document.createElement("ul");
    list.className = "definition-list";

    (meaning.definitions || []).forEach((defObj) => {
      const li = document.createElement("li");

      const defText = document.createElement("span");
      defText.textContent = defObj.definition || "";
      li.appendChild(defText);

      if (defObj.example) {
        const example = document.createElement("div");
        example.className = "example-text";
        example.textContent = `Example: ${defObj.example}`;
        li.appendChild(example);
      }

      list.appendChild(li);
    });

    meaningDiv.appendChild(list);
    resultsContainer.appendChild(meaningDiv);
  });
}
