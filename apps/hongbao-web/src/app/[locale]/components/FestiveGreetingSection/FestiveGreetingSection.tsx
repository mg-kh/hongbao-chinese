"use client";

import FestiveGreetingBanner from "@/components/FestiveGreetingBanner/FestiveGreetingBanner";
import usePublicFestiveGreeting from "@/hooks/global-data-fetching/usePublicFestiveGreeting";
import { Container } from "@mantine/core";

/**
 * Home page banner for the festival running today, set in Dashboard >
 * General > Festive Greetings. Renders nothing outside a festival.
 */
const FestiveGreetingSection = () => {
  const { greeting } = usePublicFestiveGreeting();

  if (!greeting) return null;

  return (
    <Container
      size={"xl"}
      px={{ base: 16, sm: 24 }}
      py={{ base: 16, sm: 24 }}
      className="w-full! [animation:fade-up_0.5s_ease-out_both]"
    >
      <FestiveGreetingBanner greeting={greeting} />
    </Container>
  );
};

export default FestiveGreetingSection;
