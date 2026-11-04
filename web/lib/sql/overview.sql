SELECT COUNT(*) FILTER (WHERE qualified) AS qualified_groups, COUNT(DISTINCT city) AS cities, COALESCE(SUM(est_arr) FILTER (WHERE qualified), 0) AS est_arr FROM v_groups;
