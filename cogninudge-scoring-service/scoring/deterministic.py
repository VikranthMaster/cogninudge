import os
import re
import string
from functools import lru_cache
from typing import Iterable

ANIMAL_WORDS = {
    # Mammals
    "ant", "antelope", "ape", "armadillo",
    "baboon", "badger", "bat", "bear", "beaver", "bison", "boar", "buffalo",
    "bull", "bunny",
    "camel", "cat", "cheetah", "chimpanzee", "chimp", "chinchilla",
    "chipmunk", "cow", "coyote", "cub",
    "deer", "dingo", "dog", "dolphin", "donkey",
    "elephant", "elk", "ermine",
    "ferret", "fox",
    "gazelle", "gerbil", "giraffe", "gnu", "goat", "gorilla", "groundhog",
    "guinea", "guineapig",
    "hamster", "hare", "hedgehog", "hippopotamus", "hippo", "horse",
    "hyena",
    "ibex", "impala",
    "jackal", "jaguar",
    "kangaroo", "kitten", "koala",
    "lamb", "lemur", "leopard", "lion", "llama", "lynx",
    "mammoth", "manatee", "mandrill", "meerkat", "mink", "mole", "mongoose",
    "monkey", "moose", "mouse", "mule", "muskrat",
    "narwhal",
    "ocelot", "okapi", "opossum", "orangutan", "orca", "otter", "ox",
    "panda", "panther", "pig", "platypus", "pony", "porcupine", "porpoise",
    "possum", "puma", "puppy",
    "rabbit", "raccoon", "ram", "rat", "reindeer", "rhinoceros", "rhino",
    "seal", "sheep", "shrew", "skunk", "sloth", "squirrel", "stallion",
    "steer",
    "tapir", "tiger",
    "walrus", "warthog", "weasel", "whale", "wildebeest", "wolf",
    "wolverine", "wombat",
    "yak",
    "zebra",
    # Birds
    "albatross", "bird", "blackbird", "bluebird", "budgie",
    "canary", "cardinal", "chicken", "cock", "cockatoo", "condor",
    "cormorant", "crane", "crow", "cuckoo",
    "dove", "duck",
    "eagle", "egret", "emu",
    "falcon", "finch", "flamingo",
    "goose", "grouse", "gull",
    "hawk", "hen", "heron", "hornbill", "hummingbird",
    "ibis",
    "jay",
    "kingfisher", "kiwi",
    "lark", "lovebird",
    "macaw", "magpie", "mockingbird", "mynah", "myna",
    "nightingale",
    "oriole", "osprey", "ostrich", "owl",
    "parakeet", "parrot", "partridge", "peacock", "pelican", "penguin",
    "pheasant", "pigeon",
    "quail",
    "raven", "robin", "rooster",
    "seagull", "sparrow", "starling", "stork", "swallow", "swan",
    "toucan", "turkey", "vulture",
    "warbler", "woodpecker", "wren",
    # Reptiles & Amphibians
    "alligator", "anaconda", "chameleon", "cobra", "crocodile",
    "frog", "gecko", "iguana", "komodo", "lizard", "newt",
    "python", "salamander", "snake", "toad", "tortoise", "turtle", "viper",
    # Fish & Marine
    "bass", "catfish", "clam", "clownfish", "cod", "crab", "crayfish",
    "eel", "fish", "goldfish",
    "herring", "jellyfish", "lobster",
    "mackerel", "mussel",
    "octopus", "oyster",
    "prawn", "pufferfish",
    "salmon", "sardine", "seahorse", "shark", "shrimp", "snail",
    "squid", "starfish", "stingray", "swordfish",
    "trout", "tuna",
    "whale",
    # Insects & Arachnids
    "ant", "bee", "beetle", "butterfly", "caterpillar", "centipede",
    "cicada", "cockroach", "cricket", "dragonfly",
    "firefly", "flea", "fly",
    "grasshopper",
    "hornet",
    "ladybug", "locust", "louse",
    "mantis", "millipede", "mosquito", "moth",
    "scorpion", "spider",
    "termite", "tick",
    "wasp", "worm",
}


def _levenshtein(a: str, b: str) -> int:
    rows = len(a) + 1
    cols = len(b) + 1
    dp = [[0] * cols for _ in range(rows)]
    for i in range(rows):
        dp[i][0] = i
    for j in range(cols):
        dp[0][j] = j
    for i in range(1, rows):
        for j in range(1, cols):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            dp[i][j] = min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    return dp[-1][-1]


def _normalize(text: str) -> str:
    return _normalize_text(text)


def score_word_list_recall(transcript: str, targets: list[str]) -> dict:
    words = _normalize(transcript).split()
    matched = []
    for target in targets:
        t = _normalize(target)
        hit = any(w == t or _levenshtein(w, t) <= 1 for w in words)
        matched.append({"target": target, "matched": hit})
    score = sum(1 for m in matched if m["matched"])
    return {"score": score, "max": len(targets), "matched": matched}


def score_orientation_time(
    answers: dict[str, str],
    expected: dict[str, str],
) -> dict:
    """Server-side orientation time scoring helper (optional; primary scoring is client-side)."""
    fields = ["day", "date", "month", "year", "season"]
    matched = []
    score = 0
    for field in fields:
        typed = _normalize(answers.get(field, ""))
        truth = _normalize(expected.get(field, ""))
        hit = bool(typed) and (typed == truth or _levenshtein(typed, truth) <= 1)
        if hit:
            score += 1
        matched.append({"field": field, "matched": hit})
    return {"score": score, "max": 5, "matched": matched}


def _normalize_text(text: str) -> str:
    lowered = text.lower()
    translator = str.maketrans("", "", string.punctuation)
    stripped = lowered.translate(translator)
    return " ".join(stripped.split())


def _word_distance(a_words: list[str], b_words: list[str]) -> int:
    rows = len(a_words) + 1
    cols = len(b_words) + 1
    dp = [[0] * cols for _ in range(rows)]

    for i in range(rows):
        dp[i][0] = i
    for j in range(cols):
        dp[0][j] = j

    for i in range(1, rows):
        for j in range(1, cols):
            cost = 0 if a_words[i - 1] == b_words[j - 1] else 1
            dp[i][j] = min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost,
            )
    return dp[-1][-1]


def score_exact_phrase(transcript: str, target: str) -> dict:
    transcript_normalized = _normalize_text(transcript)
    target_normalized = _normalize_text(target)
    distance = _word_distance(transcript_normalized.split(), target_normalized.split())
    score = 1 if transcript_normalized == target_normalized else 0
    return {
        "score": score,
        "max": 1,
        "transcript_normalized": transcript_normalized,
        "target_normalized": target_normalized,
        "word_edit_distance": distance,
    }


def _contains_whole_word(haystack: str, needle: str) -> bool:
    pattern = rf"\b{re.escape(needle.lower())}\b"
    return re.search(pattern, haystack.lower()) is not None


def score_naming(transcript: str, target_word: str, acceptable_alternates: list[str]) -> dict:
    acceptable = [target_word, *acceptable_alternates]
    transcript_normalized = _normalize_text(transcript)
    matched = next(
        (candidate for candidate in acceptable if _contains_whole_word(transcript_normalized, candidate)),
        None,
    )
    return {
        "score": 1 if matched else 0,
        "max": 1,
        "transcript_normalized": transcript_normalized,
        "matched_word": matched,
        "accepted_words": acceptable,
    }


@lru_cache(maxsize=1)
def _load_wordlist() -> set[str]:
    override = os.getenv("COGNINUDGE_WORDLIST_OVERRIDE")
    candidates = [
        override,
        "/usr/share/dict/words",
        os.path.join(os.path.dirname(__file__), "wordlist_en.txt"),
    ]
    words: set[str] = set()
    for path in candidates:
        if not os.path.exists(path):
            continue
        with open(path, "r", encoding="utf-8", errors="ignore") as handle:
            for line in handle:
                cleaned = line.strip().lower()
                if cleaned:
                    words.add(cleaned)
        if words:
            return words
    return words


def _tokenize_with_original_case(transcript: str) -> Iterable[tuple[str, str]]:
    for token in re.findall(r"[A-Za-z][A-Za-z'-]*", transcript):
        normalized = token.lower()
        yield token, normalized


def _looks_like_proper_noun(original: str) -> bool:
    return len(original) > 1 and original[0].isupper() and original[1:].islower()


def _is_animal_word(word: str) -> bool:
    """Check if a word is an animal name, with Levenshtein fuzzy tolerance for typos."""
    if word in ANIMAL_WORDS:
        return True
    # Allow distance <= 2 for words >= 4 chars (catches 'pinguin' -> 'penguin', etc.)
    if len(word) >= 4:
        for animal in ANIMAL_WORDS:
            if abs(len(animal) - len(word)) > 2:
                continue
            if _levenshtein(word, animal) <= 2:
                return True
    return False


def score_fluency_words(
    transcript: str,
    letter: str | None,
    category: str | None,
    word_list_path: str,
) -> dict:
    if word_list_path and os.path.exists(word_list_path):
        os.environ["COGNINUDGE_WORDLIST_OVERRIDE"] = word_list_path
        _load_wordlist.cache_clear()

    valid_words = _load_wordlist()
    letter_filter = (letter or "").strip().lower()
    is_animal_category = category and category.lower() == "animals"
    seen: set[str] = set()
    accepted: list[str] = []
    rejected: list[dict] = []

    for original, normalized in _tokenize_with_original_case(transcript):
        reason = None
        if letter_filter and not normalized.startswith(letter_filter):
            reason = "wrong_initial_letter"
        elif normalized in seen:
            reason = "duplicate"
        elif _looks_like_proper_noun(original) and not is_animal_category:
            reason = "proper_noun_like"
        elif is_animal_category and not _is_animal_word(normalized):
            reason = "not_in_category"
        elif not is_animal_category and valid_words and normalized not in valid_words:
            # For letter fluency, also try fuzzy against the wordlist
            if not any(_levenshtein(normalized, w) <= 1 for w in valid_words if abs(len(w) - len(normalized)) <= 1):
                reason = "not_in_word_list"

        if reason:
            rejected.append({"word": original, "reason": reason})
            continue

        seen.add(normalized)
        accepted.append(normalized)

    return {
        "score": len(accepted),
        "max": len(accepted),
        "valid_word_count": len(accepted),
        "valid_words": accepted,
        "rejected_words": rejected,
        "letter": letter,
        "category": category,
    }


def _parse_spoken_numbers(transcript: str) -> list[int]:
    word_map = {
        "zero": 0,
        "one": 1,
        "two": 2,
        "three": 3,
        "four": 4,
        "five": 5,
        "six": 6,
        "seven": 7,
        "eight": 8,
        "nine": 9,
        "ten": 10,
        "eleven": 11,
        "twelve": 12,
        "thirteen": 13,
        "fourteen": 14,
        "fifteen": 15,
        "sixteen": 16,
        "seventeen": 17,
        "eighteen": 18,
        "nineteen": 19,
        "twenty": 20,
        "thirty": 30,
        "forty": 40,
        "fifty": 50,
        "sixty": 60,
        "seventy": 70,
        "eighty": 80,
        "ninety": 90,
        "hundred": 100,
    }
    tokens = re.findall(r"[A-Za-z0-9-]+", transcript.lower())
    numbers: list[int] = []
    current = 0
    for token in tokens:
        if token.isdigit():
            if current:
                numbers.append(current)
                current = 0
            numbers.append(int(token))
            continue
        if token in word_map:
            val = word_map[token]
            if val == 100 and current > 0:
                current *= 100
            elif val >= 20 and current > 0:
                current += val
            elif current > 0 and val < 20:
                current += val
                numbers.append(current)
                current = 0
            else:
                current += val
                if val < 20:
                    numbers.append(current)
                    current = 0
    if current:
        numbers.append(current)
    return numbers


def score_digit_sequence(transcript: str, sequence: list[int]) -> dict:
    parsed = _parse_spoken_numbers(transcript)
    matched = parsed[: len(sequence)] == sequence
    return {"score": 1 if matched else 0, "max": 1, "parsed": parsed, "target": sequence}


def score_serial7_sequence(transcript: str) -> dict:
    parsed = _parse_spoken_numbers(transcript)
    if len(parsed) < 2:
        return {"score": 0, "max": 3, "parsed": parsed, "correct_steps": 0}
    correct_steps = 0
    for i in range(1, len(parsed)):
        if parsed[i - 1] - parsed[i] == 7:
            correct_steps += 1
    score = 3 if correct_steps >= 4 else 2 if correct_steps == 3 else 1 if correct_steps == 2 else 0
    return {
        "score": score,
        "max": 3,
        "parsed": parsed,
        "correct_steps": correct_steps,
    }


def _extract_spoken_letters(transcript: str) -> list[str]:
    """Extract spoken letters from transcript, handling both direct letters and phonetic spellings."""
    # Letter name mapping for phonetic spellings
    letter_names = {
        "a": ["ay", "eh", "eigh"],
        "b": ["bee", "be"],
        "c": ["see", "cee"],
        "d": ["dee", "de"],
        "e": ["ee"],
        "f": ["ef", "eff"],
        "g": ["gee", "ge"],
        "h": ["aitch", "h"],
        "i": ["eye", "i"],
        "j": ["jay", "j"],
        "k": ["kay", "k"],
        "l": ["el", "ell"],
        "m": ["em", "emm"],
        "n": ["en", "enn"],
        "o": ["oh", "ou"],
        "p": ["pee", "pe"],
        "q": ["cue", "que", "kew"],
        "r": ["ar", "arr", "are"],
        "s": ["ess", "es"],
        "t": ["tee", "te"],
        "u": ["you", "u"],
        "v": ["vee", "ve"],
        "w": ["double-u", "double you", "doubleu", "doubleyou"],
        "x": ["ex", "ecks"],
        "y": ["why", "wi"],
        "z": ["zee", "zed"],
    }
    
    # Reverse mapping: phonetic name -> letter
    name_to_letter = {}
    for letter, names in letter_names.items():
        for name in names:
            name_to_letter[name.lower()] = letter
    
    normalized = _normalize_text(transcript)
    # Keep multi-word letter names (e.g. "double you") intact before splitting.
    for multi in ("double you", "double u"):
        if multi in normalized:
            normalized = normalized.replace(multi, multi.replace(" ", ""))
    words = normalized.split()
    
    letters = []
    for word in words:
        # Check if it's a single letter
        if len(word) == 1 and word.isalpha():
            letters.append(word.upper())
        # Check if it's a phonetic name
        elif word.lower() in name_to_letter:
            letters.append(name_to_letter[word.lower()].upper())
        # Skip short filler words; do not first-letter-guess them
        elif word in {"the", "a", "an", "and", "uh", "um", "letter", "is", "its"}:
            continue
        # Contiguous letter run (e.g. Whisper emits "DLROW" as one token)
        elif word.isalpha() and len(word) > 1:
            letters.extend(list(word.upper()))
    
    return letters


def score_spelled_word(transcript: str, target: str = "DLROW") -> dict:
    """Score spelled word by comparing extracted letters to target."""
    letters = _extract_spoken_letters(transcript)
    target_letters = list(target.upper())
    
    score = 0
    for i, ch in enumerate(target_letters):
        if i < len(letters) and letters[i] == ch:
            score += 1
    
    return {
        "score": score,
        "max": len(target_letters),
        "parsed": letters,
        "target": target_letters,
    }
