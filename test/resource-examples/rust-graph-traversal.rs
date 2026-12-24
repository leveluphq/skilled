fn checks() {
    // Every directed graph on three nodes, against Floyd-Warshall distances.
    for mask in 0_u32..512 {
        let mut graph = vec![Vec::new(); 3];
        let mut distance = [[99_usize; 3]; 3];
        for from in 0..3 {
            distance[from][from] = 0;
            for to in 0..3 {
                if mask & (1 << (from * 3 + to)) != 0 {
                    graph[from].push(to);
                    distance[from][to] = distance[from][to].min(1);
                }
            }
        }
        for k in 0..3 {
            for i in 0..3 {
                for j in 0..3 {
                    distance[i][j] = distance[i][j].min(distance[i][k] + distance[k][j]);
                }
            }
        }
        for start in 0..3 {
            let order = bfs(&graph, start);
            assert!(order.windows(2).all(|pair| distance[start][pair[0]] <= distance[start][pair[1]]));
            let (mut seen, mut recursive) = (vec![false; 3], Vec::new());
            dfs_recursive(&graph, start, &mut seen, &mut recursive);
            assert_eq!(dfs(&graph, start), recursive);
            for target in 0..3 {
                let reached = distance[start][target] < 99;
                assert_eq!(order.contains(&target), reached);
                assert_eq!(recursive.contains(&target), reached);
                match shortest_path(&graph, start, target) {
                    None => assert!(!reached),
                    Some(path) => {
                        assert_eq!(path.len() - 1, distance[start][target]);
                        assert_eq!((path[0], path[path.len() - 1]), (start, target));
                        assert!(path.windows(2).all(|pair| graph[pair[0]].contains(&pair[1])));
                    }
                }
            }
        }
    }

    let names = HashMap::from([
        ("a".to_string(), vec!["b".to_string(), "c".to_string()]),
        ("b".to_string(), vec!["a".to_string(), "d".to_string()]),
    ]);
    assert_eq!(bfs_names(&names, "a"), ["a", "b", "c", "d"]);
    assert_eq!(bfs_names(&names, "missing"), ["missing"]);

    let grid = |rows: &[&str]| rows.iter().map(|row| row.chars().collect()).collect::<Vec<Vec<char>>>();
    assert_eq!(num_islands(grid(&["1100", "0101", "0001"])), 2);
    assert_eq!(num_islands(grid(&["101", "010", "101"])), 5);
    assert_eq!(num_islands(grid(&["111", "101", "111"])), 1);
    assert_eq!(num_islands(grid(&["0"])), 0);

    let nodes: Vec<_> = (0..3).map(|id| Rc::new(RefCell::new(Node { id, neighbors: Vec::new() }))).collect();
    for (from, to) in [(0, 0), (0, 1), (1, 2), (2, 0)] {
        nodes[from].borrow_mut().neighbors.push(Rc::clone(&nodes[to]));
    }
    assert_eq!(bfs_nodes(&nodes[0]), [0, 1, 2]);
}
