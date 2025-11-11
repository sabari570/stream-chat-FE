import { useQuery } from "@tanstack/react-query";
import { conversationService } from "../services/conversationService";
import { useEffect, useState } from "react";

function useDebouce<T>(value: T, delay = 400): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);

    return debounced;
}

export const useSearchUsers = (query: string, page = 1) => {
    const debouncedQuery = useDebouce(query.trim(), 400);

    return useQuery({
        queryKey: ["searchUsers", debouncedQuery, page],
        queryFn: () => conversationService.searchUsers(debouncedQuery, page),
        enabled: debouncedQuery.length >= 2,
        cacheTime: 1000 * 60 * 10, // keep cached for 10 mins
        refetchOnWindowFocus: false,
    });
}