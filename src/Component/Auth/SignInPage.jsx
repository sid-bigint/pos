import { SignIn } from "@clerk/clerk-react";

const SignInPage = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-green-50">
            <SignIn
                appearance={{
                    elements: {
                        rootBox: "mx-auto",
                        card: "shadow-xl"
                    }
                }}
                routing="path"
                path="/sign-in"
                signUpUrl="/sign-up"
                forceRedirectUrl="/dashboard"
            />
        </div>
    );
};

export default SignInPage;
