import { SignUp } from "@clerk/clerk-react";

const SignUpPage = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-green-50">
            <SignUp
                appearance={{
                    elements: {
                        rootBox: "mx-auto",
                        card: "shadow-xl"
                    }
                }}
                routing="path"
                path="/sign-up"
                signInUrl="/sign-in"
                forceRedirectUrl="/dashboard"
            />
        </div>
    );
};

export default SignUpPage;
