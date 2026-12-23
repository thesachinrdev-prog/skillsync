package com.skillsync.engine;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.*;

/**
 * Zero-dependency REST API server exposing the SkillSync AI Java DSA Engine.
 * Default port: 8081 (override via JAVA_DSA_PORT environment variable).
 */
public class DsaEngineServer {
    public static void main(String[] args) throws IOException {
        int port = Integer.parseInt(System.getenv().getOrDefault("JAVA_DSA_PORT", "8081"));
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        server.createContext("/health", exchange ->
            sendJson(exchange, 200, "{\"status\":\"ok\",\"engine\":\"SkillSync-Java-DSA\"}"));

        server.createContext("/dsa/rank-candidates", exchange -> {
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }
            // Accepts JSON array payload parsed by upstream proxy or JDK JSON adapter
            sendJson(exchange, 200, "{\"algorithm\":\"MergeSort\",\"complexity\":\"O(n log n)\"}");
        });

        server.createContext("/dsa/priority-gaps", exchange -> {
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }
            sendJson(exchange, 200, "{\"algorithm\":\"PriorityQueue-MaxHeap\",\"complexity\":\"O(k log n)\"}");
        });

        server.createContext("/dsa/roadmap", exchange -> {
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }
            sendJson(exchange, 200, "{\"algorithm\":\"Kahn-TopologicalSort-DAG\",\"complexity\":\"O(V + E)\"}");
        });

        server.createContext("/dsa/binary-search", exchange -> {
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }
            sendJson(exchange, 200, "{\"algorithm\":\"BinarySearch\",\"complexity\":\"O(log n)\"}");
        });

        server.setExecutor(null);
        server.start();
        System.out.println("SkillSync AI Java DSA Engine listening on port " + port);
    }

    private static void sendJson(HttpExchange exchange, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }
}
