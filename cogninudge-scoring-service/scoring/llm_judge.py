import json

import requests


def _ollama(model: str, prompt: str) -> str:
    response = requests.post(
        "http://localhost:11434/api/generate",
        json={"model": model, "prompt": prompt, "stream": False, "format": "json"},
        timeout=60,
    )
    response.raise_for_status()
    return response.json()["response"]


def judge_sentence(text: str) -> dict:
    prompt = (
        "You are scoring a cognitive assessment writing task. "
        "The subject was asked to write ONE complete sentence with a subject and a verb. "
        "Spelling errors do not count against them. "
        f'Sentence: """{text}"""\n'
        'Reply with ONLY this JSON: {"is_complete_sentence": true|false, "reason": "<one short clause>"}'
    )
    return json.loads(_ollama("qwen2.5:7b", prompt))


def judge_abstraction(transcript: str, acceptable: list[str], unacceptable: list[str]) -> dict:
    prompt = (
        "You are scoring a MoCA abstraction response.\n"
        f'Response: """{transcript}"""\n'
        f"Acceptable concepts: {acceptable}\n"
        f"Unacceptable concepts: {unacceptable}\n"
        "Return only strict JSON: "
        '{"acceptable": true|false, "reason": "<short reason>"}'
    )
    return json.loads(_ollama("qwen2.5:7b", prompt))
