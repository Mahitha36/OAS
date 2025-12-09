# scripts/enroll_student.py

import os
import cv2

OUTPUT_ROOT = os.path.join("data", "enrollments")

def enroll_student(reg_no: str, max_images: int = 50):
    save_dir = os.path.join(OUTPUT_ROOT, reg_no)
    os.makedirs(save_dir, exist_ok=True)

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("❌ Could not open webcam.")
        return

    count = 0
    print(f"🎓 Enrolling student {reg_no}. Press 'q' to quit early.")

    while count < max_images:
        ret, frame = cap.read()
        if not ret:
            break

        cv2.imshow("Enroll Student", frame)
        key = cv2.waitKey(1) & 0xFF

        if key == ord("c"):
            filename = os.path.join(save_dir, f"img_{count:03d}.jpg")
            cv2.imwrite(filename, frame)
            print(f"📸 Saved {filename}")
            count += 1

        if key == ord("q"):
            break

    cap.release()
    cv2.destroyAllWindows()
    print(f"✅ Enrollment capture finished for {reg_no}, images saved: {count}")

if __name__ == "__main__":
    reg_no = input("Enter student registration number: ").strip()
    enroll_student(reg_no)
