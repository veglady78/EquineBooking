import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Link,
} from "@react-email/components";

interface WelcomeEmailProps {
  memberName: string;
  loginUrl: string;
}

export function WelcomeEmail({
  memberName = "Rider",
  loginUrl = "https://example.com/login",
}: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#f5f5f4", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ maxWidth: "520px", margin: "40px auto", backgroundColor: "#ffffff", borderRadius: "12px", overflow: "hidden" }}>
          <Section style={{ backgroundColor: "#065f46", padding: "32px 40px", textAlign: "center" }}>
            <Heading style={{ color: "#ffffff", margin: 0, fontSize: "22px" }}>
              🐴 Welcome to Sherrifs Mountain Stables!
            </Heading>
          </Section>
          <Section style={{ padding: "32px 40px" }}>
            <Text style={{ fontSize: "16px", fontWeight: "bold", color: "#1c1917" }}>
              Hi {memberName},
            </Text>
            <Text style={{ color: "#57534e", fontSize: "15px", lineHeight: "1.6" }}>
              Welcome to Sherrifs Mountain Stables! Your account is set up and ready to go.
              You can now browse our lesson schedule and book your first ride.
            </Text>
            <Text style={{ color: "#57534e", fontSize: "14px" }}>
              Here&apos;s what you can do with your account:
            </Text>
            <ul style={{ color: "#57534e", fontSize: "14px", lineHeight: "2" }}>
              <li>Browse and book group or private lessons</li>
              <li>Purchase lesson packages at discounted rates</li>
              <li>View your upcoming and past bookings</li>
              <li>Manage your riding profile</li>
            </ul>
            <Link
              href={loginUrl}
              style={{
                display: "inline-block",
                backgroundColor: "#059669",
                color: "#ffffff",
                padding: "12px 28px",
                borderRadius: "6px",
                textDecoration: "none",
                fontWeight: "bold",
                fontSize: "14px",
                marginTop: "16px",
              }}
            >
              Sign In &amp; Book a Lesson
            </Link>
          </Section>
          <Section style={{ backgroundColor: "#f5f5f4", padding: "16px 40px", textAlign: "center" }}>
            <Text style={{ color: "#a8a29e", fontSize: "12px", margin: 0 }}>
              Sherrifs Mountain Stables · info@sherrifs.co.uk
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default WelcomeEmail;
