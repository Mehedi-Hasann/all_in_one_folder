import { Role, User, UserStatus } from "../../generated/client";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";

interface IRegisterCustomerPayload {
  name : string;
  email : string;
  password : string;
}
interface ILoginUserPayload {
  email : string;
  password : string;
}

const registerCustomer = async (payload : IRegisterCustomerPayload) => {
  const {name , email , password} = payload;

  if(!name || !email || !password){
    throw new Error("All fields are required");
  }

  const data = await auth.api.signUpEmail({
    body : {
      name,
      email,
      password,
      role : Role.CUSTOMER
    }
  })
  await prisma.user.update({
    where : {
      id : data.user.id,
      emailVerified : false,
      role : Role.CUSTOMER
    },
    data : {
      emailVerified : true
    }
  })

  if(!data.user){
    throw new Error("Failed to create user");
  }

  const customer = await prisma.$transaction( async(tx) => {
    const customerTx = await tx.customer.create({
      data : {
        userId : data.user.id,
        name : data.user.name,
        email : data.user.email
      }
    });
    return customerTx;
  });

  return {
    ...data,
    customer
  }
}

const loginUser = async (payload : ILoginUserPayload) => {
  const {email , password} = payload;

  if(!email || !password){
    throw new Error("All fields are required");
  }

  const data = await auth.api.signInEmail({
    body : {
      email,
      password
    }
  })
  if(!data.user){
    throw new Error("Invalid credentials");
  }

  if(data.user.isDeleted || data.user.userStatus === UserStatus.DELETED){
    throw new Error("Your account is deleted.");
  }

  return data;
}

export const AuthService = {
  registerCustomer,
  loginUser
}