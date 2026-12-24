static class Checks {
    static void check(boolean condition) { if (!condition) throw new AssertionError(); }

    static void run() {
        Random random = new Random(7);
        for (int round = 0; round < 500; round++) {
            int[] nums = random.ints(1 + random.nextInt(8), -5, 6).toArray();
            int[] sorted = nums.clone();
            Arrays.sort(sorted);
            int[][] points = new int[nums.length][];
            for (int i = 0; i < nums.length; i++) points[i] = new int[] {nums[i], random.nextInt(11) - 5};
            int[] distances = Arrays.stream(points).mapToInt(Published::squaredDistance).sorted().toArray();
            for (int k = 1; k <= nums.length; k++) {
                check(Published.findKthLargest(nums, k) == sorted[nums.length - k]);
                int[] closest = Arrays.stream(Published.kClosest(points, k)).mapToInt(Published::squaredDistance).sorted().toArray();
                check(Arrays.equals(closest, Arrays.copyOf(distances, k)));
            }
        }
        check(Published.findKthLargest(new int[] {Integer.MIN_VALUE, Integer.MAX_VALUE}, 1) == Integer.MAX_VALUE);

        // The claims the page makes in its text.
        PriorityQueue<Published.Task> byPriority = new PriorityQueue<>(Comparator.comparingInt(Published.Task::priority));
        for (String name : List.of("a", "b", "c", "d")) byPriority.add(new Published.Task(name, 1));
        StringBuilder order = new StringBuilder();
        while (!byPriority.isEmpty()) order.append(byPriority.poll().name());
        check(order.toString().equals("adcb"));
        PriorityQueue<Map.Entry<String, Integer>> entries = new PriorityQueue<>(Map.Entry.comparingByValue(Comparator.reverseOrder()));
        entries.addAll(Map.of("x", 1, "y", 5).entrySet());
        check(entries.peek().getValue() == 5);
        TreeSet<Published.Task> tree = new TreeSet<>(Comparator.comparingInt(Published.Task::priority));
        tree.add(new Published.Task("a", 1));
        tree.add(new Published.Task("b", 1));
        check(tree.size() == 1);
        throwsError(ClassCastException.class, () -> new PriorityQueue<Object>().add(new Published.Task("a", 1)));
        throwsError(NullPointerException.class, () -> new PriorityQueue<Integer>().add(null));
        throwsError(NoSuchElementException.class, () -> new PriorityQueue<Integer>().remove());
        check(new PriorityQueue<Integer>().poll() == null && new PriorityQueue<Integer>().peek() == null);
    }

    static void throwsError(Class<? extends RuntimeException> kind, Runnable action) {
        try { action.run(); } catch (RuntimeException error) { check(kind.isInstance(error)); return; }
        throw new AssertionError("expected " + kind);
    }
}
