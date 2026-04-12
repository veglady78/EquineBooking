import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Hr,
  Link,
} from "@react-email/components";

interface BookingConfirmationProps {
  memberName: string;
  lessonName: string;
  lessonDate: string;
  lessonTime: string;
  instructorName: string;
  bookingRef: string;
  amountPaid: string;
  dashboardUrl: string;
}

export function BookingConfirmation({
  memberName = "Rider",
  lessonName = "Group Lesson",
  lessonDate = "Monday, 1 January",
  lessonTime = "10:00 AM",
  instructorName = "Jane Smith",
  bookingRef = "SMS-ABCDE1",
  amountPaid = "£35.00",
  dashboardUrl = "https://example.com/bookings",
}: BookingConfirmationProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#f5f5f4", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ maxWidth: "520px", margin: "40px auto", backgroundColor: "#ffffff", borderRadius: "12px", overflow: "hidden" }}>
          {/* Header */}
          <Section style={{ backgroundColor: "#065f46", padding: "32px 40px", textAlign: "center" }}>
            <Heading style={{ color: "#ffffff", margin: 0, fontSize: "22px", fontWeight: "bold" }}>
              🐴 Sherrifs Mountain Stables
            </Heading>
            <Text style={{ color: "#a7f3d0", margin: "8px 0 0", fontSize: "14px" }}>
              Booking Confirmed
            </Text>
          </Section>

          {/* Body */}
          <Section style={{ padding: "32px 40px" }}>
            <Text style={{ color: "#1c1917", fontSize: "16px", fontWeight: "bold" }}>
              Hi {memberName},
            </Text>
            <Text style={{ color: "#57534e", fontSize: "15px", lineHeight: "1.6" }}>
              Great news — your lesson is confirmed! Here are your details:
            </Text>

            <Section style={{ backgroundColor: "#f0fdf4", borderRadius: "8px", padding: "20px 24px", margin: "24px 0", border: "1px solid #bbf7d0" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  {[
                    ["Lesson", lessonName],
                    ["Date", lessonDate],
                    ["Time", lessonTime],
                    ["Instructor", instructorName],
                    ["Booking Ref", bookingRef],
                    ["Amount Paid", amountPaid],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <td style={{ padding: "6px 0", color: "#6b7280", fontSize: "13px", fontWeight: "bold", width: "40%" }}>
                        {label}
                      </td>
                      <td style={{ padding: "6px 0", color: "#1c1917", fontSize: "14px" }}>
                        {value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>

            <Text style={{ color: "#57534e", fontSize: "14px" }}>
              Please arrive <strong>10 minutes before your lesson</strong> to allow time to tack up.
              Appropriate footwear (heeled boots) and a hard hat are required.
            </Text>

            <Hr style={{ borderColor: "#e7e5e4", margin: "24px 0" }} />

            <Link
              href={dashboardUrl}
              style={{
                display: "inline-block",
                backgroundColor: "#059669",
                color: "#ffffff",
                padding: "12px 28px",
                borderRadius: "6px",
                textDecoration: "none",
                fontWeight: "bold",
                fontSize: "14px",
              }}
            >
              View My Bookings
            </Link>
          </Section>

          {/* Footer */}
          <Section style={{ backgroundColor: "#f5f5f4", padding: "20px 40px", textAlign: "center" }}>
            <Text style={{ color: "#a8a29e", fontSize: "12px", margin: 0 }}>
              Sherrifs Mountain Stables · info@sherrifs.co.uk
            </Text>
            <Text style={{ color: "#a8a29e", fontSize: "12px", margin: "4px 0 0" }}>
              To cancel or reschedule, visit your{" "}
              <Link href={dashboardUrl} style={{ color: "#059669" }}>bookings page</Link>.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default BookingConfirmation;
