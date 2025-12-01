import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { 
  IoMail, 
  IoLockClosed, 
  IoPersonOutline,
  IoEyeOutline, 
  IoEyeOffOutline,
  IoSchoolOutline,
} from 'react-icons/io5';
import { useAuth } from '@hooks/useAuth';
import { Button, Input, Alert, Select } from '@components/common';
import { validateEmail, validatePassword, checkPasswordStrength } from '@utils/validators';
import { BRANCHES, YEARS } from '@utils/constants';

function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(null);
  
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password');

  const handlePasswordChange = (e) => {
    const pwd = e.target.value;
    if (pwd) {
      const strength = checkPasswordStrength(pwd);
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(null);
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      setError('');
      
      const { confirmPassword, ...userData } = data;
      
      await registerUser(userData);
      
      toast.success('Registration successful! Please verify your email.');
      navigate('/verify-email');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const strengthColors = {
    weak: 'bg-red-500',
    medium: 'bg-yellow-500',
    strong: 'bg-green-500',
  };

  const branchOptions = Object.entries(BRANCHES).map(([key, value]) => ({
    value: key,
    label: value,
  }));

  const yearOptions = Object.entries(YEARS).map(([key, value]) => ({
    value: key,
    label: value,
  }));

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Create an account
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Join the IIITM Insight community
        </p>
      </div>

      {error && (
        <Alert variant="danger" className="mb-6" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full Name"
          placeholder="Enter your full name"
          leftIcon={<IoPersonOutline />}
          error={errors.name?.message}
          fullWidth
          {...register('name', {
            required: 'Name is required',
            minLength: {
              value: 2,
              message: 'Name must be at least 2 characters',
            },
          })}
        />

        <Input
          label="Email"
          type="email"
          placeholder="you@iiitmg.ac.in"
          leftIcon={<IoMail />}
          error={errors.email?.message}
          helperText="Use your IIITM email address"
          fullWidth
          {...register('email', {
            required: 'Email is required',
            validate: (value) => validateEmail(value) || 'Please enter a valid email',
          })}
        />

        <Input
          label="Roll Number"
          placeholder="2021BTCS001"
          leftIcon={<IoSchoolOutline />}
          error={errors.rollNumber?.message}
          fullWidth
          {...register('rollNumber', {
            required: 'Roll number is required',
            pattern: {
              value: /^[0-9]{4}[A-Z]{4}[0-9]{3}$/,
              message: 'Invalid roll number format',
            },
          })}
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Branch"
            placeholder="Select branch"
            options={branchOptions}
            error={errors.branch?.message}
            fullWidth
            {...register('branch', {
              required: 'Branch is required',
            })}
          />

          <Select
            label="Year"
            placeholder="Select year"
            options={yearOptions}
            error={errors.year?.message}
            fullWidth
            {...register('year', {
              required: 'Year is required',
            })}
          />
        </div>

        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Create a strong password"
            leftIcon={<IoLockClosed />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="cursor-pointer"
              >
                {showPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
              </button>
            }
            error={errors.password?.message}
            fullWidth
            {...register('password', {
              required: 'Password is required',
              validate: (value) => validatePassword(value) || 'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
              onChange: handlePasswordChange,
            })}
          />
          
          {passwordStrength && (
            <div className="mt-2">
              <div className="flex items-center gap-2 mb-1">
                <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${strengthColors[passwordStrength.strength]}`}
                    style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400 capitalize">
                  {passwordStrength.strength}
                </span>
              </div>
              {passwordStrength.suggestions.length > 0 && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {passwordStrength.suggestions[0]}
                </p>
              )}
            </div>
          )}
        </div>

        <Input
          label="Confirm Password"
          type={showConfirmPassword ? 'text' : 'password'}
          placeholder="Confirm your password"
          leftIcon={<IoLockClosed />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="cursor-pointer"
            >
              {showConfirmPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
            </button>
          }
          error={errors.confirmPassword?.message}
          fullWidth
          {...register('confirmPassword', {
            required: 'Please confirm your password',
            validate: (value) => value === password || 'Passwords do not match',
          })}
        />

        <div className="flex items-start">
          <input
            type="checkbox"
            className="w-4 h-4 mt-1 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            {...register('acceptTerms', {
              required: 'You must accept the terms and conditions',
            })}
          />
          <label className="ml-2 text-sm text-gray-600 dark:text-gray-400">
            I agree to the{' '}
            <Link to="/terms" className="text-primary-600 hover:text-primary-500 dark:text-primary-400">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-primary-600 hover:text-primary-500 dark:text-primary-400">
              Privacy Policy
            </Link>
          </label>
        </div>
        {errors.acceptTerms && (
          <p className="text-sm text-red-600 dark:text-red-400 -mt-2">
            {errors.acceptTerms.message}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isLoading}
          size="lg"
        >
          Create Account
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default SignupForm;
