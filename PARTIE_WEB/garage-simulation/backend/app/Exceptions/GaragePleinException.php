<?php

namespace App\Exceptions;

use Exception;

class GaragePleinException extends Exception
{
    protected $message = 'Le garage est plein. Maximum 2 réparations simultanées autorisées.';
}
