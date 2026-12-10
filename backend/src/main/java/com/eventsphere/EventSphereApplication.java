package com.eventsphere;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class EventSphereApplication {
    public static void main(String[] args) {
        // JDK 26 is newer than the ByteBuddy version used by Hibernate; allow it explicitly
        System.setProperty("net.bytebuddy.experimental", "true");
        SpringApplication.run(EventSphereApplication.class, args);
    }
}
