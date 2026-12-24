func bruteForce(text string) int {
	runes := []rune(text)
	best := 0
	for left := range runes {
		seen := make(map[rune]bool)
		for right := left; right < len(runes) && !seen[runes[right]]; right++ {
			seen[runes[right]] = true
			best = max(best, right-left+1)
		}
	}
	return best
}
func checks() {
	alphabet := []rune{'a', 'b', '🙂', 'é', '\u0301'}
	for length, combinations := 0, 1; length <= 5; length, combinations = length+1, combinations*len(alphabet) {
		for code := 0; code < combinations; code++ {
			runes := make([]rune, length)
			for i, rest := 0, code; i < length; i, rest = i+1, rest/len(alphabet) {
				runes[i] = alphabet[rest%len(alphabet)]
			}
			if text := string(runes); lengthOfLongestSubstring(text) != bruteForce(text) {
				panic("Wrong length for " + text)
			}
		}
	}
	for text, want := range map[string]int{"": 0, "abcabcbb": 3, "abba": 2, "dvdf": 3, "tmmzuxt": 5, "a🙂b": 3} {
		if lengthOfLongestSubstring(text) != want {
			panic("Wrong length for " + text)
		}
	}
}
